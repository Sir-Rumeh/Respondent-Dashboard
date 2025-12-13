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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// --- CONSTANTS: Major Nigerian Banks & Codes ---
// The value for the select/dropdown will be the 'code' (string)
const NIGERIAN_BANKS = [
	{ value: "044", label: "Access Bank" },
	{ value: "063", label: "Access Bank (Diamond)" },
	{ value: "035", label: "ALAT by WEMA" },
	{ value: "023", label: "Citibank Nigeria" },
	{ value: "050", label: "Ecobank Nigeria" },
	{ value: "070", label: "Fidelity Bank" },
	{ value: "011", label: "First Bank of Nigeria" },
	{ value: "214", label: "First City Monument Bank (FCMB)" },
	{ value: "058", label: "Guaranty Trust Bank (GTB)" },
	{ value: "030", label: "Heritage Bank" },
	{ value: "301", label: "Jaiz Bank" },
	{ value: "082", label: "Keystone Bank" },
	{ value: "221", label: "Stanbic IBTC Bank" },
	{ value: "068", label: "Standard Chartered Bank" },
	{ value: "232", label: "Sterling Bank" },
	{ value: "032", label: "Union Bank of Nigeria" },
	{ value: "033", label: "United Bank for Africa (UBA)" },
	{ value: "215", label: "Unity Bank" },
	{ value: "035", label: "Wema Bank" },
	{ value: "057", label: "Zenith Bank" },
].sort((a, b) => a.label.localeCompare(b.label));

interface WithdrawalModalProps {
	isOpen: boolean;
	onClose: () => void;
}

type FormValues = {
	amount: string; // Keep as string for better validation control
	accountNumber: string;
	bankCode: string;
};

const WithdrawalModal: React.FC<WithdrawalModalProps> = ({ isOpen, onClose }) => {
	const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

	// Account Resolution States
	const [resolvedAccountName, setResolvedAccountName] = useState<string | null>("");
	const [isResolving, setIsResolving] = useState(false);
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
			accountNumber: "",
			bankCode: "",
		},
	});

	const accountNumber = watch("accountNumber");
	const bankCode = watch("bankCode");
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

			toast.success(`₦${data.amount} withdrawal to ${resolvedAccountName} initiated!`);
			onClose(); // Close the modal on success
		} catch (error) {
			toast.error("Withdrawal failed. Please try again.");
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleCloseModal = () => {
		// Reset state on close if necessary, or let react-hook-form handle it
		onClose();
	};

	const isAccountValid = accountNumber.length === 10;
	const isReadyToSubmit = isAccountValid && bankCode !== "" && parseFloat(amount) > 0;

	return (
		<>
			<Dialog open={isOpen} onOpenChange={handleCloseModal}>
				<DialogContent className="sm:max-w-[600px] bg-white z-50 rounded-sm">
					<DialogHeader className="">
						<DialogTitle className="text-center text-2xl font-bold text-black">
							Initiate Withdrawal
						</DialogTitle>
						<p className="text-center text-sm text-muted-foreground">
							Transfer funds to your Nigerian bank account.
						</p>
					</DialogHeader>

					<form
						onSubmit={handleSubmit(handleWithdrawal)}
						className="flex flex-col items-center gap-5 py-2"
					>
						{/* 1. Bank Dropdown */}
						<div className="w-full">
							<Label htmlFor="bankCode" className="text-black dark:text-white mb-2">
								Bank Name
							</Label>
							{/* Reusing your standard styled select/dropdown pattern */}
							<Select
								{...register("bankCode", { required: "Bank is required" })}
								onValueChange={(value) => {
									setValue("bankCode", value);
								}}

								// value={formSta.value}
							>
								<SelectTrigger className="w-full **px-5** pe-6 py-6 rounded-xl bg-neutral-100 dark:bg-slate-800 border border-neutral-300 dark:border-slate-700 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 !shadow-none !ring-0 cursor-pointer">
									<SelectValue placeholder="Select bank" />
								</SelectTrigger>
								<SelectContent>
									{NIGERIAN_BANKS.map((bank) => (
										<SelectItem
											className="cursor-pointer"
											key={bank.label}
											value={bank.value}
										>
											{bank.label}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>

						{/* 2. Account Number Input */}
						<div className="w-full">
							<Label htmlFor="accountNumber" className="text-black dark:text-white mb-2">
								Account Number (10 Digits)
							</Label>
							<Input
								type="text"
								{...register("accountNumber", {
									required: "Account number is required",
									minLength: { value: 10, message: "Must be 10 digits" },
									maxLength: { value: 10, message: "Must be 10 digits" },
									pattern: { value: /^\d{10}$/, message: "Must be a 10-digit number" },
								})}
								id="accountNumber"
								placeholder="Enter 10-digit account number"
								className="border border-primary/50 px-5 dark:border-primary/50 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 h-12 rounded-md shadow-none! ring-0!"
								onChange={(e) => {
									// Frontend check to only allow digits
									const val = e.target.value.replace(/\D/g, "");
									setValue("accountNumber", val, { shouldValidate: true });
								}}
								value={accountNumber} // Control input with state for live validation/resolution
							/>

							{/* Validation and Resolution Feedback */}
							<div className="min-h-[20px] mt-1">
								{errors.accountNumber ? (
									<p className="text-red-500 text-sm">{errors.accountNumber.message}</p>
								) : isResolving ? (
									<div className="flex items-center gap-2 text-muted-foreground animate-in fade-in slide-in-from-top-1">
										<Loader2 className="w-3 h-3 animate-spin" />
										<span className="text-xs font-medium">Verifying account...</span>
									</div>
								) : resolvedAccountName ? (
									<div className="flex items-center gap-2 text-green-600 animate-in fade-in slide-in-from-top-1">
										<CheckCircle2 className="w-3 h-3" />
										<span className="text-xs font-bold uppercase tracking-wide">
											{resolvedAccountName}
										</span>
									</div>
								) : resolveError ? (
									<div className="flex items-center gap-2 text-red-500 animate-in fade-in slide-in-from-top-1">
										<AlertCircle className="w-3 h-3" />
										<span className="text-xs font-medium">{resolveError}</span>
									</div>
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
								disabled={isSubmitting || isResolving || !isReadyToSubmit}
							>
								{isSubmitting ? (
									<>
										<Loader2 className="animate-spin h-4.5 w-4.5 mr-2" />
										Processing Withdrawal...
									</>
								) : (
									"Confirm Withdrawal"
								)}
							</Button>
						</DialogFooter>
					</form>
				</DialogContent>
			</Dialog>
		</>
	);
};

export default WithdrawalModal;
