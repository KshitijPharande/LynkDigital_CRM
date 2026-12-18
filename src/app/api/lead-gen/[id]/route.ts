import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

// GET /api/lead-gen/[id] - Fetch single campaign
export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const campaign = await prisma.leadGenCampaign.findUnique({
      where: { id: params.id },
      include: {
        owner: {
          select: { id: true, name: true, email: true, designation: true },
        },
      },
    });

    if (!campaign) {
      return NextResponse.json(
        { error: "Campaign not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ campaign });
  } catch (error) {
    console.error("Fetch lead gen campaign error:", error);
    return NextResponse.json(
      { error: "Failed to fetch campaign" },
      { status: 500 }
    );
  }
}

// PATCH /api/lead-gen/[id] - Update campaign
export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      campaignName,
      clientOrNiche,
      channel,
      region,
      status,
      priority,
      ownerId,
      googleSheetUrl,
      googleDriveUrl,
      briefDocsUrl,
      landingPageUrl,
      targetLeads,
      notes,
    } = body;

    const existing = await prisma.leadGenCampaign.findUnique({
      where: { id: params.id },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Campaign not found" },
        { status: 404 }
      );
    }

    const parsedTargetLeads =
      targetLeads !== undefined
        ? targetLeads !== null && String(targetLeads).trim() !== ""
          ? Number(targetLeads)
          : null
        : undefined;

    const updatedCampaign = await prisma.leadGenCampaign.update({
      where: { id: params.id },
      data: {
        ...(campaignName !== undefined && campaignName.trim()
          ? { campaignName: campaignName.trim() }
          : {}),
        ...(clientOrNiche !== undefined
          ? { clientOrNiche: clientOrNiche?.trim() || "General" }
          : {}),
        ...(channel !== undefined
          ? { channel: channel?.trim() || "Meta Ads" }
          : {}),
        ...(region !== undefined ? { region: region?.trim() || null } : {}),
        ...(status ? { status } : {}),
        ...(priority ? { priority } : {}),
        ...(ownerId !== undefined ? { ownerId: ownerId || null } : {}),
        ...(googleSheetUrl !== undefined
          ? { googleSheetUrl: googleSheetUrl?.trim() || null }
          : {}),
        ...(googleDriveUrl !== undefined
          ? { googleDriveUrl: googleDriveUrl?.trim() || null }
          : {}),
        ...(briefDocsUrl !== undefined
          ? { briefDocsUrl: briefDocsUrl?.trim() || null }
          : {}),
        ...(landingPageUrl !== undefined
          ? { landingPageUrl: landingPageUrl?.trim() || null }
          : {}),
        ...(parsedTargetLeads !== undefined
          ? {
              targetLeads:
                parsedTargetLeads !== null && Number.isFinite(parsedTargetLeads)
                  ? parsedTargetLeads
                  : null,
            }
          : {}),
        ...(notes !== undefined ? { notes: notes?.trim() || null } : {}),
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true, designation: true },
        },
      },
    });

    await prisma.activityLog.create({
      data: {
        action: "LEAD_GEN_UPDATED",
        entityType: "LEAD_GEN",
        entityId: updatedCampaign.id,
        details: `Updated lead gen campaign "${updatedCampaign.campaignName}"`,
        userId: currentUser.id,
      },
    });

    return NextResponse.json({ success: true, campaign: updatedCampaign });
  } catch (error) {
    console.error("Update lead gen campaign error:", error);
    return NextResponse.json(
      { error: "Failed to update campaign" },
      { status: 500 }
    );
  }
}

// DELETE /api/lead-gen/[id] - Delete campaign
export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const campaign = await prisma.leadGenCampaign.findUnique({
      where: { id: params.id },
    });

    if (!campaign) {
      return NextResponse.json(
        { error: "Campaign not found" },
        { status: 404 }
      );
    }

    await prisma.leadGenCampaign.delete({
      where: { id: params.id },
    });

    await prisma.activityLog.create({
      data: {
        action: "LEAD_GEN_DELETED",
        entityType: "LEAD_GEN",
        entityId: campaign.id,
        details: `Removed lead gen campaign "${campaign.campaignName}"`,
        userId: currentUser.id,
      },
    });

    return NextResponse.json({ success: true, message: "Campaign deleted" });
  } catch (error) {
    console.error("Delete lead gen campaign error:", error);
    return NextResponse.json(
      { error: "Failed to delete campaign" },
      { status: 500 }
    );
  }
}
