import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

// GET /api/lead-gen - List lead generation campaigns with optional filters
export async function GET(request: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    const channel = searchParams.get("channel");
    const search = searchParams.get("search");

    const where: any = {};

    if (status && status !== "ALL") {
      where.status = status;
    }

    if (priority && priority !== "ALL") {
      where.priority = priority;
    }

    if (channel && channel !== "ALL") {
      where.channel = channel;
    }

    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { campaignName: { contains: q, mode: "insensitive" } },
        { clientOrNiche: { contains: q, mode: "insensitive" } },
        { channel: { contains: q, mode: "insensitive" } },
        { region: { contains: q, mode: "insensitive" } },
      ];
    }

    const campaigns = await prisma.leadGenCampaign.findMany({
      where,
      orderBy: [{ priority: "asc" }, { createdAt: "desc" }],
      include: {
        owner: {
          select: { id: true, name: true, email: true, designation: true },
        },
      },
    });

    return NextResponse.json({ campaigns });
  } catch (error) {
    console.error("Fetch lead gen campaigns error:", error);
    return NextResponse.json(
      { error: "Failed to fetch lead generation campaigns" },
      { status: 500 }
    );
  }
}

// POST /api/lead-gen - Create a new lead generation campaign
export async function POST(request: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      campaignName,
      clientOrNiche,
      channel = "Meta Ads",
      region,
      status = "ACTIVE",
      priority = "MEDIUM",
      ownerId,
      googleSheetUrl,
      googleDriveUrl,
      briefDocsUrl,
      landingPageUrl,
      targetLeads,
      notes,
    } = body;

    if (!campaignName || !campaignName.trim()) {
      return NextResponse.json(
        { error: "Campaign name is required" },
        { status: 400 }
      );
    }

    const parsedTargetLeads =
      targetLeads !== undefined && targetLeads !== null && String(targetLeads).trim() !== ""
        ? Number(targetLeads)
        : null;

    const newCampaign = await prisma.leadGenCampaign.create({
      data: {
        campaignName: campaignName.trim(),
        clientOrNiche: clientOrNiche?.trim() || "General",
        channel: channel?.trim() || "Meta Ads",
        region: region?.trim() || null,
        status,
        priority,
        ownerId: ownerId || null,
        googleSheetUrl: googleSheetUrl?.trim() || null,
        googleDriveUrl: googleDriveUrl?.trim() || null,
        briefDocsUrl: briefDocsUrl?.trim() || null,
        landingPageUrl: landingPageUrl?.trim() || null,
        targetLeads: Number.isFinite(parsedTargetLeads) ? parsedTargetLeads : null,
        notes: notes?.trim() || null,
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true, designation: true },
        },
      },
    });

    await prisma.activityLog.create({
      data: {
        action: "LEAD_GEN_CREATED",
        entityType: "LEAD_GEN",
        entityId: newCampaign.id,
        details: `Created lead gen campaign "${newCampaign.campaignName}" (${newCampaign.channel})`,
        userId: currentUser.id,
      },
    });

    return NextResponse.json(
      { success: true, campaign: newCampaign },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create lead gen campaign error:", error);
    return NextResponse.json(
      { error: "Failed to create lead generation campaign" },
      { status: 500 }
    );
  }
}
