import React, { useEffect, useRef, useState } from "react";
import GoogleIcon from "@/public/assets/images/icons/google-icon.png";
import Image from "next/image";
import { Button } from "../ui/button";
import { Loader2 } from "lucide-react";
import { useLoading } from "@/contexts/LoadingContext";
import { GoogleCredentialResponse } from "@/types/auth";
import toast from "react-hot-toast";
import { signIn } from "next-auth/react";

const SocialLogin = () => {
	const { loading, setLoading } = useLoading();

	const [loadingButtonProvider, setLoadingButtonProvider] = useState<null | "google" | "github">(null);

	const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
		setLoading(true);

		const form = e.currentTarget;
		const clickedButton = (document.activeElement as HTMLButtonElement)?.value;
		setLoadingButtonProvider(clickedButton === "google" || clickedButton === "github" ? clickedButton : null);

		setTimeout(() => {
			setLoading(false);
		}, 2000);
	};

	const handleSuccess = (response: GoogleCredentialResponse) => {
		console.log("Login successful:", response);
		const idToken = response.credential;
	};

	const handleError = () => {
		toast.error("Google Sign-In failed.");
		console.error("Google Sign-In failed.");
	};

	// 3. Initialize the Google login service
	// useGoogleLogin({
	// 	onSuccess: handleSuccess,
	// 	onError: handleError,
	// });

	// const customBtnRef = useRef<HTMLButtonElement>(null);
	// const hiddenButton = document.querySelector<HTMLDivElement>('#google-signin-button div[role="button"]');
	// useEffect(() => {
	// 	const handleCustomClick = () => {
	// 		// Trigger a click on the actual button rendered by Google's SDK
	// 		if (hiddenButton) {
	// 			hiddenButton.click();
	// 		}
	// 	};

	// 	if (customBtnRef.current) {
	// 		customBtnRef.current.addEventListener("click", handleCustomClick);
	// 	}

	// 	return () => {
	// 		if (customBtnRef.current) {
	// 			customBtnRef.current.removeEventListener("click", handleCustomClick);
	// 		}
	// 	};
	// }, []);

	// const handleCustomClick = () => {
	// 	if (hiddenButton) {
	// 		hiddenButton.click();
	// 	}
	// };

	const handleSignIn = () => {
		signIn("google", {
			callbackUrl: "/dashboard",
		});
	};

	return (
		<div className="mt-8 flex flex-col items-center gap-3 w-full">
			<div id="google-signin-button" className="w-full hidden"></div>
			{/* Google Button */}
			<Button
				id="custom-social-login-button"
				// ref={customBtnRef}
				onClick={handleSignIn}
				className="w-full font-semibold text-neutral-600 hover:text-neutral-600 dark:text-neutral-200 py-6 px-2 border border-neutral-600/50 rounded-lg text-sm flex items-center justify-center gap-3 line-height-1 hover:border-primary/50 hover:bg-primary/4 disabled:opacity-80"
				variant="outline"
				type="button"
				name="action"
				value="google"
				disabled={loadingButtonProvider === "google" || loading}
			>
				{loadingButtonProvider === "google" ? (
					<>
						<Loader2 className="animate-spin h-4.5 w-4.5" />
						Loading...
					</>
				) : (
					<>
						<Image src={GoogleIcon} alt="google" width={18} height={18} />
						Continue with Google
					</>
				)}
			</Button>
		</div>
	);
};

export default SocialLogin;
