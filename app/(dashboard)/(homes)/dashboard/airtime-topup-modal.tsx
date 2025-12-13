/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

interface WithdrawalModalProps {
	isOpen: boolean;
	onClose: () => void;
}

type FormValues = {
	phoneNumber: string;
	amount: string; // Keep as string for better validation control
};

const AirtimeTopUpModal: React.FC<WithdrawalModalProps> = ({ isOpen, onClose }) => {
	const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
	const [resolveError, setResolveError] = useState<string | null>(null);

	const {
		register,
		handleSubmit,
		watch,
		setValue,
		formState: { errors },
	} = useForm<FormValues>({
		defaultValues: {
			amount: "",
			phoneNumber: "",
		},
	});

	const phoneNumber = watch("phoneNumber");
	const amount = watch("amount");

	const handleWithdrawal = async (data: FormValues) => {
		setIsSubmitting(true);

		try {
			// --- START Mock Withdrawal API Call ---
			// const payload = {
			//    account_number: data.accountNumber,
			//    bank_code: data.bankCode,
			//    amount: parseFloat(data.amount),
			//    recipient_name: resolvedAccountName,
			// };

			await new Promise((resolve) => setTimeout(resolve, 2000));
			// --- END Mock Withdrawal API Call ---

			toast.success(`₦${data.amount} airtime top up initiated initiated!`);
			onClose(); // Close the modal on success
		} catch (error) {
			toast.error("Top up failed. Please try again.");
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleCloseModal = () => {
		// Reset state on close if necessary, or let react-hook-form handle it
		onClose();
	};

	const isAccountValid = phoneNumber.length === 11;
	const isReadyToSubmit = isAccountValid && parseFloat(amount) > 0;

	return (
		<>
			<Dialog open={isOpen} onOpenChange={handleCloseModal}>
				<DialogContent className="sm:max-w-[600px] bg-white z-50 rounded-sm">
					<DialogHeader className="">
						<DialogTitle className="text-center text-2xl font-bold text-black">
							Initiate Airtime Top Up
						</DialogTitle>
						<p className="text-center text-sm text-muted-foreground">
							Topup airtime to your phone number.
						</p>
					</DialogHeader>

					<form
						onSubmit={handleSubmit(handleWithdrawal)}
						className="flex flex-col items-center gap-5 py-2"
					>
						{/* 2. Account Number Input */}
						<div className="w-full">
							<Label htmlFor="accountNumber" className="text-black dark:text-white mb-2">
								Phone Number (11 Digits)
							</Label>
							<Input
								type="text"
								{...register("phoneNumber", {
									required: "Account number is required",
									minLength: { value: 11, message: "Must be 11 digits" },
									maxLength: { value: 11, message: "Must be 11 digits" },
									pattern: { value: /^\d{10}$/, message: "Must be a 11-digit number" },
								})}
								id="phoneNumber"
								placeholder="Enter 11-digit phone number"
								className="border border-primary/50 px-5 dark:border-primary/50 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 h-12 rounded-md shadow-none! ring-0!"
								onChange={(e) => {
									// Frontend check to only allow digits
									const val = e.target.value.replace(/\D/g, "");
									setValue("phoneNumber", val, { shouldValidate: true });
								}}
								value={phoneNumber} // Control input with state for live validation/resolution
							/>

							{/* Validation and Resolution Feedback */}
							<div className="min-h-[20px] mt-1">
								{errors.phoneNumber ? (
									<p className="text-red-500 text-sm">{errors.phoneNumber.message}</p>
								) : (
									<span className="text-xs text-muted-foreground">
										Enter 10 digits account number.
									</span>
								)}
							</div>
						</div>

						{/* 3. Amount Input */}
						<div className="w-full">
							<Label htmlFor="amount" className="text-black dark:text-white mb-2">
								Amount (₦)
							</Label>
							<Input
								type="text"
								{...register("amount", {
									required: "Amount is required",
									validate: (value) =>
										parseFloat(value) > 0 || "Amount must be greater than zero",
								})}
								id="amount"
								placeholder="e.g. 5000.00"
								className="border border-primary/50 px-5 dark:border-primary/50 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 h-12 rounded-md shadow-none! ring-0!"
								onChange={(e) => {
									// Frontend check to only allow valid currency format
									const val = e.target.value;
									if (/^\d*\.?\d*$/.test(val)) {
										setValue("amount", val, { shouldValidate: true });
									}
								}}
								value={amount}
							/>
							{errors.amount && <p className="text-red-500 text-sm">{errors.amount.message}</p>}
						</div>

						<DialogFooter className="w-full mt-4">
							<Button
								type="submit"
								className="mt-6 bg-primary hover:bg-primary/90 text-white cursor-pointer px-8 py-6 rounded-sm w-full"
								disabled={isSubmitting || !isReadyToSubmit}
							>
								{isSubmitting ? (
									<>
										<Loader2 className="animate-spin h-4.5 w-4.5 mr-2" />
										Processing Top Up...
									</>
								) : (
									"Top Up"
								)}
							</Button>
						</DialogFooter>
					</form>
				</DialogContent>
			</Dialog>
		</>
	);
};

export default AirtimeTopUpModal;
