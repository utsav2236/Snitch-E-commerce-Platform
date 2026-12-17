import offerModel from "../models/offer.model.js";

export function isOfferWithinDates(offer, now = new Date()) {
  if (!offer?.startDate || !offer?.endDate) return false;
  const startBoundary = new Date(offer.startDate);
  startBoundary.setUTCHours(0, 0, 0, 0);
  const endBoundary = new Date(offer.endDate);
  endBoundary.setUTCHours(23, 59, 59, 999);
  return now >= startBoundary && now <= endBoundary;
}

export const getActiveOffers = async (_req, res) => {
  try {
    const now = new Date();
    const candidates = await offerModel
      .find({ isActive: true })
      .sort({ createdAt: -1 })
      .lean();

    const offers = candidates.filter((offer) =>
      isOfferWithinDates(offer, now),
    );

    return res.status(200).json({
      success: true,
      offers,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const validateOffer = async (req, res) => {
  try {
    const { code, cartTotal } = req.body;
    if (!code || !String(code).trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Offer code is required" });
    }

    const normalizedCode = String(code).trim().toUpperCase();
    const offer = await offerModel.findOne({ code: normalizedCode }).lean();

    if (!offer) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid offer code" });
    }

    if (!offer.isActive) {
      return res
        .status(400)
        .json({ success: false, message: "This offer is no longer active" });
    }

    const now = new Date();
    if (!isOfferWithinDates(offer, now)) {
      return res.status(400).json({
        success: false,
        message: "This offer has expired or is not yet active",
      });
    }

    const total = Math.max(0, Number(cartTotal) || 0);
    const discountAmount = Math.min(offer.discountValue, total);
    const finalAmount = Math.max(0, total - discountAmount);

    return res.status(200).json({
      success: true,
      offer,
      discountAmount,
      finalAmount,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};
