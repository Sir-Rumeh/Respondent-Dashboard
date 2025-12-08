"use client";

import React, { useRef, useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Camera, Loader2 } from "lucide-react";
import DefaultUploadedImage from "@/public/assets/images/user-grid/user-grid-bg1.png";
import { StaticImageData } from "next/image";
import { updateProfilePic } from "@/config/profile-actions";
import toast from "react-hot-toast";

const AvatarUpload = ({ currentProfilePic }: { currentProfilePic: string }) => {
	const [isLoading, setIsLoading] = useState<boolean>(false);
	const [imagePreview, setImagePreview] = useState<string | StaticImageData>(
		currentProfilePic ? currentProfilePic : DefaultUploadedImage
	);
	const fileInputRef = useRef<HTMLInputElement>(null);

	const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const formData = new FormData();
		const file = e.target.files?.[0];
		if (file) {
			const reader = new FileReader();
			reader.onloadend = async () => {
				const base64String = reader.result as string;
				formData.append("profile_image", base64String);
				setImagePreview(base64String);
				try {
					setIsLoading(true);
					const res = await updateProfilePic(formData);
					setIsLoading(false);
					if (res) {
						toast.success("Profile picture updated successfully!");
					}
				} catch (error) {
					setIsLoading(false);
					console.error("Upload failed", error);
				}
			};
			reader.readAsDataURL(file);
		}
	};

	return (
		<div className="avatar-upload">
			<div className="avatar-edit absolute top-[8rem] end-[5rem] z-[1] cursor-pointer">
				{isLoading ? (
					<>
						<Loader2 className="animate-spin h-[35px] w-[35px] text-primary" />
					</>
				) : (
					<>
						<Input
							type="file"
							id="imageUpload"
							accept=".png, .jpg, .jpeg"
							ref={fileInputRef}
							onChange={handleImageChange}
							hidden
						/>
						<Label
							htmlFor="imageUpload"
							className="w-8 h-8 flex justify-center items-center bg-primary/20 dark:bg-primary/70 text-primary/90 dark:text-prmary/90 border border-primary/90 hover:bg-primary/20 text-lg rounded-full cursor-pointer"
						>
							<Camera className="w-4 h-4 text-primary/80" />
						</Label>
					</>
				)}
			</div>
			<img
				src={typeof imagePreview === "string" ? imagePreview : imagePreview.src}
				alt="User Avatar"
				className="border br-white border-width-2-px w-[200px] h-[200px] rounded-full object-cover mx-auto"
			/>
		</div>
	);
};

export default AvatarUpload;
