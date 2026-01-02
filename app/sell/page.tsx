"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/useAuth";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { CATEGORIES, CONDITIONS, DURATIONS } from "@/lib/constants";
import { Card } from "@/components/ui/card";
import { Eye, Upload, X, Image as ImageIcon, Bold, Italic, List, ListOrdered } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type FormStep = "basics" | "media" | "description" | "pricing" | "shipping";

interface ListingFormData {
  title: string;
  category: string;
  condition: string;
  images: string[];
  description: string;
  startingBid: string;
  reservePrice: string;
  buyNowPrice: string;
  duration: number;
  shippingPayer: "buyer" | "seller";
  estimatedShippingCost: string;
}

export default function SellPage() {
  const router = useRouter();
  const { user } = useAuth();
  const createAuction = useMutation(api.auctions.createAuction);

  const [currentStep, setCurrentStep] = useState<FormStep>("basics");
  const [isDraft, setIsDraft] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [formData, setFormData] = useState<ListingFormData>({
    title: "",
    category: "",
    condition: "",
    images: [],
    description: "",
    startingBid: "",
    reservePrice: "",
    buyNowPrice: "",
    duration: 7 * 24 * 60 * 60 * 1000,
    shippingPayer: "buyer",
    estimatedShippingCost: "",
  });

  const steps: { id: FormStep; label: string; icon: string }[] = [
    { id: "basics", label: "The Basics", icon: "📝" },
    { id: "media", label: "Media", icon: "📷" },
    { id: "description", label: "Description", icon: "📄" },
    { id: "pricing", label: "Pricing & Timing", icon: "💰" },
    { id: "shipping", label: "Shipping", icon: "📦" },
  ];

  const currentStepIndex = steps.findIndex((s) => s.id === currentStep);

  const handleInputChange = (field: keyof ListingFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    setIsUploading(true);
    try {
      // Simulate upload - in production, use Cloudinary or similar
      const uploadPromises = Array.from(files).map(async (file) => {
        return new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            resolve(reader.result as string);
          };
          reader.readAsDataURL(file);
        });
      });

      const uploadedImages = await Promise.all(uploadPromises);
      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, ...uploadedImages].slice(0, 10),
      }));
      toast.success("Images uploaded successfully");
    } catch (error) {
      toast.error("Failed to upload images");
    } finally {
      setIsUploading(false);
    }
  };

  const removeImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const setCoverImage = (index: number) => {
    setFormData((prev) => {
      const newImages = [...prev.images];
      const [cover] = newImages.splice(index, 1);
      return { ...prev, images: [cover, ...newImages] };
    });
  };

  const handleSaveDraft = async () => {
    if (!user) {
      router.push("/login");
      return;
    }

    try {
      setIsDraft(true);
      await createAuction({
        sellerId: user._id,
        title: formData.title || "Untitled Listing",
        description: formData.description || "",
        category: formData.category || "collectibles",
        condition: (formData.condition || "good") as any,
        images: formData.images,
        startingBid: parseFloat(formData.startingBid) || 1,
        reservePrice: formData.reservePrice ? parseFloat(formData.reservePrice) : undefined,
        buyNowPrice: formData.buyNowPrice ? parseFloat(formData.buyNowPrice) : undefined,
        scheduledStartTime: Date.now(),
        duration: formData.duration,
        status: "draft",
      });
      toast.success("Draft saved successfully");
      router.push("/dashboard/selling");
    } catch (error) {
      toast.error("Failed to save draft");
    } finally {
      setIsDraft(false);
    }
  };

  const handlePublish = async () => {
    if (!user) {
      router.push("/login");
      return;
    }

    // Validation
    if (!formData.title.trim()) {
      toast.error("Please enter a title");
      setCurrentStep("basics");
      return;
    }
    if (!formData.category) {
      toast.error("Please select a category");
      setCurrentStep("basics");
      return;
    }
    if (!formData.condition) {
      toast.error("Please select a condition");
      setCurrentStep("basics");
      return;
    }
    if (formData.images.length === 0) {
      toast.error("Please upload at least one image");
      setCurrentStep("media");
      return;
    }
    if (!formData.description.trim()) {
      toast.error("Please enter a description");
      setCurrentStep("description");
      return;
    }
    if (!formData.startingBid || parseFloat(formData.startingBid) <= 0) {
      toast.error("Please enter a valid starting bid");
      setCurrentStep("pricing");
      return;
    }

    try {
      await createAuction({
        sellerId: user._id,
        title: formData.title,
        description: formData.description,
        category: formData.category,
        condition: formData.condition as any,
        images: formData.images,
        startingBid: parseFloat(formData.startingBid),
        reservePrice: formData.reservePrice ? parseFloat(formData.reservePrice) : undefined,
        buyNowPrice: formData.buyNowPrice ? parseFloat(formData.buyNowPrice) : undefined,
        scheduledStartTime: Date.now(),
        duration: formData.duration,
        status: "live",
      });
      toast.success("Auction published successfully!");
      router.push("/dashboard/selling");
    } catch (error) {
      toast.error("Failed to publish auction");
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Card className="p-8 max-w-md text-center">
            <h2 className="text-2xl font-bold mb-4">Sign In Required</h2>
            <p className="text-gray-600 mb-6">
              You need to sign in to create a listing.
            </p>
            <Button onClick={() => router.push("/login")}>Sign In</Button>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-neutral-50">
      <Header />
      <main className="flex-1 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-8">
            {/* Sidebar */}
            <aside className="w-64 shrink-0">
              <div className="bg-white rounded-lg border p-4 sticky top-24">
                <div className="mb-4">
                  <h2 className="font-semibold text-sm text-gray-500 mb-1">
                    Listing Progress
                  </h2>
                  <p className="text-xs text-gray-400">Draft saved 2m ago</p>
                </div>
                <nav className="space-y-1">
                  {steps.map((step, index) => {
                    const isActive = step.id === currentStep;
                    const isCompleted = index < currentStepIndex;
                    return (
                      <button
                        key={step.id}
                        onClick={() => setCurrentStep(step.id)}
                        className={cn(
                          "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition",
                          isActive
                            ? "bg-blue-50 text-blue-600"
                            : isCompleted
                            ? "text-gray-700 hover:bg-gray-50"
                            : "text-gray-400 hover:bg-gray-50"
                        )}
                      >
                        <span className="text-lg">{step.icon}</span>
                        <span>{step.label}</span>
                      </button>
                    );
                  })}
                </nav>
                <div className="mt-6 p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-start gap-2">
                    <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-white text-xs">💡</span>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-blue-900">Pro Tip</p>
                      <p className="text-xs text-blue-700 mt-1">
                        Listings with 5+ photos sell for 20% more on average.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1">
              <div className="bg-white rounded-lg border">
                <div className="border-b px-8 py-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h1 className="text-3xl font-bold">Create New Listing</h1>
                      <p className="text-gray-600 mt-1">
                        Fill in the details below to list your item for auction.
                      </p>
                    </div>
                    <Button variant="outline" size="sm" className="gap-2">
                      <Eye className="h-4 w-4" />
                      Preview
                    </Button>
                  </div>
                </div>

                <div className="p-8">
                  {/* The Basics */}
                  {currentStep === "basics" && (
                    <div className="space-y-6">
                      <div>
                        <h2 className="text-xl font-semibold mb-4">The Basics</h2>
                        <div className="space-y-4">
                          <div>
                            <Label htmlFor="title">Item Title</Label>
                            <Input
                              id="title"
                              placeholder="e.g. 1965 Vintage Typewriter"
                              value={formData.title}
                              onChange={(e) => handleInputChange("title", e.target.value)}
                              className="mt-1.5"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label htmlFor="category">Category</Label>
                              <Select
                                value={formData.category}
                                onValueChange={(value) => handleInputChange("category", value)}
                              >
                                <SelectTrigger className="mt-1.5">
                                  <SelectValue placeholder="Select a category" />
                                </SelectTrigger>
                                <SelectContent>
                                  {CATEGORIES.map((cat) => (
                                    <SelectItem key={cat.value} value={cat.value}>
                                      {cat.icon} {cat.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label htmlFor="condition">Condition</Label>
                              <Select
                                value={formData.condition}
                                onValueChange={(value) => handleInputChange("condition", value)}
                              >
                                <SelectTrigger className="mt-1.5">
                                  <SelectValue placeholder="New" />
                                </SelectTrigger>
                                <SelectContent>
                                  {CONDITIONS.map((cond) => (
                                    <SelectItem key={cond.value} value={cond.value}>
                                      {cond.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Media */}
                  {currentStep === "media" && (
                    <div className="space-y-6">
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <h2 className="text-xl font-semibold">Media</h2>
                          <span className="text-sm text-red-500">Required</span>
                        </div>
                        <div className="space-y-4">
                          {/* Upload Area */}
                          <div className="border-2 border-dashed rounded-lg p-12 text-center bg-blue-50/30 hover:bg-blue-50/50 transition">
                            <input
                              type="file"
                              id="file-upload"
                              multiple
                              accept="image/*"
                              onChange={handleImageUpload}
                              className="hidden"
                            />
                            <label
                              htmlFor="file-upload"
                              className="cursor-pointer flex flex-col items-center"
                            >
                              <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mb-4">
                                <Upload className="h-8 w-8 text-blue-600" />
                              </div>
                              <p className="text-base font-medium text-gray-900 mb-1">
                                Drop your photos here
                              </p>
                              <p className="text-sm text-gray-500">
                                or click to browse from your computer
                              </p>
                            </label>
                          </div>

                          {/* Image Grid */}
                          {formData.images.length > 0 && (
                            <div className="grid grid-cols-4 gap-4">
                              {formData.images.map((image, index) => (
                                <div
                                  key={index}
                                  className="relative aspect-square rounded-lg overflow-hidden border-2 border-gray-200 group"
                                >
                                  <img
                                    src={image}
                                    alt={`Upload ${index + 1}`}
                                    className="w-full h-full object-cover"
                                  />
                                  {index === 0 && (
                                    <div className="absolute bottom-2 left-2 bg-gray-900 text-white text-xs px-2 py-1 rounded">
                                      COVER
                                    </div>
                                  )}
                                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                                    {index !== 0 && (
                                      <Button
                                        size="sm"
                                        variant="secondary"
                                        onClick={() => setCoverImage(index)}
                                      >
                                        Set Cover
                                      </Button>
                                    )}
                                    <Button
                                      size="sm"
                                      variant="destructive"
                                      onClick={() => removeImage(index)}
                                    >
                                      <X className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </div>
                              ))}
                              {formData.images.length < 10 && (
                                <label
                                  htmlFor="file-upload"
                                  className="aspect-square rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50/50 transition"
                                >
                                  <ImageIcon className="h-8 w-8 text-gray-400" />
                                </label>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Description */}
                  {currentStep === "description" && (
                    <div className="space-y-6">
                      <div>
                        <h2 className="text-xl font-semibold mb-4">Description</h2>
                        <div className="space-y-4">
                          {/* Toolbar */}
                          <div className="flex items-center gap-1 p-2 bg-gray-50 rounded-lg border">
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <Bold className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <Italic className="h-4 w-4" />
                            </Button>
                            <Separator orientation="vertical" className="h-6 mx-1" />
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <List className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <ListOrdered className="h-4 w-4" />
                            </Button>
                          </div>
                          <Textarea
                            placeholder="Describe your item in detail..."
                            value={formData.description}
                            onChange={(e) => handleInputChange("description", e.target.value)}
                            className="min-h-[300px] resize-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Pricing & Timing */}
                  {currentStep === "pricing" && (
                    <div className="space-y-6">
                      <div>
                        <h2 className="text-xl font-semibold mb-4">Pricing & Timing</h2>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label htmlFor="startingBid">Starting Bid</Label>
                              <div className="relative mt-1.5">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                                  $
                                </span>
                                <Input
                                  id="startingBid"
                                  type="number"
                                  step="0.01"
                                  placeholder="0.00"
                                  value={formData.startingBid}
                                  onChange={(e) => handleInputChange("startingBid", e.target.value)}
                                  className="pl-7"
                                />
                              </div>
                            </div>
                            <div>
                              <Label htmlFor="duration">Duration</Label>
                              <Select
                                value={formData.duration.toString()}
                                onValueChange={(value) =>
                                  handleInputChange("duration", parseInt(value))
                                }
                              >
                                <SelectTrigger className="mt-1.5">
                                  <SelectValue placeholder="7 Days" />
                                </SelectTrigger>
                                <SelectContent>
                                  {DURATIONS.map((dur) => (
                                    <SelectItem key={dur.value} value={dur.value.toString()}>
                                      {dur.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <div className="flex items-center gap-2">
                                <Label htmlFor="reservePrice">Reserve Price</Label>
                                <span className="text-xs text-blue-600">(Optional)</span>
                              </div>
                              <div className="relative mt-1.5">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                                  $
                                </span>
                                <Input
                                  id="reservePrice"
                                  type="number"
                                  step="0.01"
                                  placeholder="0.00"
                                  value={formData.reservePrice}
                                  onChange={(e) =>
                                    handleInputChange("reservePrice", e.target.value)
                                  }
                                  className="pl-7"
                                />
                              </div>
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <Label htmlFor="buyNowPrice">Buy It Now Price</Label>
                                <span className="text-xs text-blue-600">(Optional)</span>
                              </div>
                              <div className="relative mt-1.5">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                                  $
                                </span>
                                <Input
                                  id="buyNowPrice"
                                  type="number"
                                  step="0.01"
                                  placeholder="0.00"
                                  value={formData.buyNowPrice}
                                  onChange={(e) =>
                                    handleInputChange("buyNowPrice", e.target.value)
                                  }
                                  className="pl-7"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Shipping */}
                  {currentStep === "shipping" && (
                    <div className="space-y-6">
                      <div>
                        <h2 className="text-xl font-semibold mb-4">Shipping</h2>
                        <div className="space-y-4">
                          <div>
                            <Label>Who pays for shipping?</Label>
                            <div className="grid grid-cols-2 gap-4 mt-1.5">
                              <button
                                type="button"
                                onClick={() => handleInputChange("shippingPayer", "buyer")}
                                className={cn(
                                  "p-4 rounded-lg border-2 text-left transition",
                                  formData.shippingPayer === "buyer"
                                    ? "border-blue-600 bg-blue-50"
                                    : "border-gray-200 hover:border-gray-300"
                                )}
                              >
                                <div className="flex items-center gap-2 mb-1">
                                  <div
                                    className={cn(
                                      "w-4 h-4 rounded-full border-2 flex items-center justify-center",
                                      formData.shippingPayer === "buyer"
                                        ? "border-blue-600"
                                        : "border-gray-300"
                                    )}
                                  >
                                    {formData.shippingPayer === "buyer" && (
                                      <div className="w-2 h-2 rounded-full bg-blue-600" />
                                    )}
                                  </div>
                                  <span className="font-medium">Buyer pays</span>
                                </div>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleInputChange("shippingPayer", "seller")}
                                className={cn(
                                  "p-4 rounded-lg border-2 text-left transition",
                                  formData.shippingPayer === "seller"
                                    ? "border-blue-600 bg-blue-50"
                                    : "border-gray-200 hover:border-gray-300"
                                )}
                              >
                                <div className="flex items-center gap-2 mb-1">
                                  <div
                                    className={cn(
                                      "w-4 h-4 rounded-full border-2 flex items-center justify-center",
                                      formData.shippingPayer === "seller"
                                        ? "border-blue-600"
                                        : "border-gray-300"
                                    )}
                                  >
                                    {formData.shippingPayer === "seller" && (
                                      <div className="w-2 h-2 rounded-full bg-blue-600" />
                                    )}
                                  </div>
                                  <span className="font-medium">
                                    I will pay (Free shipping)
                                  </span>
                                </div>
                              </button>
                            </div>
                          </div>
                          <div>
                            <Label htmlFor="shippingCost">Estimated Shipping Cost</Label>
                            <div className="relative mt-1.5">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                                $
                              </span>
                              <Input
                                id="shippingCost"
                                type="number"
                                step="0.01"
                                placeholder="0.00"
                                value={formData.estimatedShippingCost}
                                onChange={(e) =>
                                  handleInputChange("estimatedShippingCost", e.target.value)
                                }
                                className="pl-7"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Actions */}
                <div className="border-t px-8 py-4 flex items-center justify-between bg-gray-50">
                  <Button
                    variant="outline"
                    onClick={handleSaveDraft}
                    disabled={isDraft}
                  >
                    Save Draft
                  </Button>
                  <div className="flex items-center gap-3">
                    {currentStepIndex > 0 && (
                      <Button
                        variant="outline"
                        onClick={() => setCurrentStep(steps[currentStepIndex - 1].id)}
                      >
                        Back
                      </Button>
                    )}
                    {currentStepIndex < steps.length - 1 ? (
                      <Button
                        onClick={() => setCurrentStep(steps[currentStepIndex + 1].id)}
                      >
                        Next
                      </Button>
                    ) : (
                      <Button onClick={handlePublish} className="bg-blue-600 hover:bg-blue-700">
                        Publish Auction
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
