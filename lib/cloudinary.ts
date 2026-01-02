export const cloudinaryConfig = {
  cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
};

export const uploadPreset = "auction_uploads"; // You'll need to create this in Cloudinary dashboard

// Image transformation presets
export const imagePresets = {
  thumbnail: "c_fill,w_200,h_200,q_auto,f_auto",
  card: "c_fill,w_400,h_300,q_auto,f_auto",
  detail: "c_limit,w_1200,q_auto,f_auto",
  carousel: "c_fill,w_800,h_600,q_auto,f_auto",
};
