/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use clinet";
import CustomDropdown from "@/app/(dashboard)/components/custom-dropdown";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
	editSurveyAgeGroup,
	editSurveyEducation,
	editSurveyGender,
	editSurveyMonthlyIncome,
	editSurveySettlement,
	editSurveyState,
	fundSurvey,
	getSurveyPropertyDetails,
	sendSurvey,
} from "@/config/survey-actions";
import { useUser } from "@/contexts/UserContext";
import { ageGroupOptions, educationOptions, monthlyIncomeOptions, statesOfNigeria } from "@/utils/constants";
import { calculateAmountCost, calculateAskCoinsCost, getPriceForQuestions } from "@/utils/questionRange";
import axios from "axios";
import { Loader2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { usePaystackPayment } from "react-paystack";

interface CheckoutModalProps {
	isOpen: boolean;
	onClose: () => void;
	surveyId: number;
	numberOfQuestions: number;
}

interface SurveyProperty {
	id: string;
	property: string;
	value: string;
}

type FormValues = {
	// surveyName: string;
};

const CheckoutModal: React.FC<CheckoutModalProps> = ({ isOpen, onClose, surveyId, numberOfQuestions }) => {
	const searchParams = useSearchParams();
	const surveyName = searchParams.get("surveyName");
	const router = useRouter();
	const {
		register,
		handleSubmit,
		watch,
		formState: { errors },
	} = useForm<FormValues>();
	const [surveyPropertyDetails, setSurveyPropertyDetails] = useState<any>();
	const [isCheckoutLoading, setIsCheckoutLoading] = useState<boolean>(false);
	const [editingProperty, setEditingProperty] = useState<SurveyProperty | null>(null);
	const [editedValue, setEditedValue] = useState<string>("");
	const [isLoading, setIsLoading] = useState<boolean>(false);
	const [estimatedBill, setEstimatedBill] = useState(0);
	const [estimatedAskCoins, setEstimatedAskCoins] = useState(0);
	const { loggedInUser } = useUser();
	const balance = loggedInUser?.wallet || 0;
	const askCoins = loggedInUser?.ask_coins || 0;

	const initialSurveyProperties: SurveyProperty[] = [
		{
			id: "1",
			property: "Gender",
			value: surveyPropertyDetails?.gender ? surveyPropertyDetails?.gender : "All gender",
		},
		{
			id: "2",
			property: "State",
			value: surveyPropertyDetails?.state ? surveyPropertyDetails?.state : "All states",
		},
		{
			id: "3",
			property: "Settlement",
			value: surveyPropertyDetails?.settlement ? surveyPropertyDetails?.settlement : "All settlement types",
		},
		{
			id: "4",
			property: "Monthly Income",
			value: surveyPropertyDetails?.montly_income ? surveyPropertyDetails?.montly_income : "All income levels",
		},
		{
			id: "5",
			property: "Age group",
			value: surveyPropertyDetails?.age_group ? surveyPropertyDetails?.age_group : "All age groups",
		},
		{
			id: "6",
			property: "Education",
			value: surveyPropertyDetails?.education ? surveyPropertyDetails?.education : "All education levels",
		},
	];

	const [surveyProperties, setSurveyProperties] = useState<SurveyProperty[]>(initialSurveyProperties);

	useEffect(() => {
		const fetchSurveyProperyDetails = async () => {
			setIsCheckoutLoading(true);
			try {
				const res = await getSurveyPropertyDetails(surveyId);
				if (res) {
					toast.success("Successfully retrieved survey properties");
					setSurveyPropertyDetails(res);
				}
			} catch (err) {
				setIsCheckoutLoading(false);
				console.error("Error fetching surveys:", err);
			} finally {
				setIsCheckoutLoading(false);
			}
		};
		if (isOpen) {
			fetchSurveyProperyDetails();
		}
	}, [isOpen]);

	useEffect(() => {
		const getEstimatedBill = () => {
			const expectedBill =
				surveyPropertyDetails?.sample_needed * calculateAmountCost(surveyPropertyDetails?.question_range);
			setEstimatedBill(expectedBill);
			const expectedAskCoins =
				surveyPropertyDetails?.sample_needed * calculateAskCoinsCost(surveyPropertyDetails?.question_range);
			setEstimatedAskCoins(expectedAskCoins);
		};
		getEstimatedBill();
	}, [surveyPropertyDetails]);

	const handleEditClick = (prop: SurveyProperty) => {
		setEditingProperty(prop);
		setEditedValue(prop.value);
	};

	const handleDialogClose = () => {
		setEditingProperty(null);
	};

	const saveEditedValues = async (prop: SurveyProperty) => {
		setIsLoading(true);
		try {
			switch (prop.property) {
				case "Gender": {
					const res = await editSurveyGender({ id: surveyId, gender: editedValue });
					if (res) {
						return toast.success(res.message);
					}
				}
				case "State": {
					const res = await editSurveyState({ id: surveyId, state: editedValue });
					if (res) {
						return toast.success(res.message);
					}
				}
				case "Settlement": {
					const res = await editSurveySettlement({ id: surveyId, settlement: editedValue });
					if (res) {
						return toast.success(res.message);
					}
				}
				case "Monthly Income": {
					const res = await editSurveyMonthlyIncome({ id: surveyId, montly_income: editedValue });
					if (res) {
						return toast.success(res.message);
					}
				}
				case "Age group": {
					const res = await editSurveyAgeGroup({ id: surveyId, age_group: editedValue });
					if (res) {
						return toast.success(res.message);
					}
				}
				case "Education": {
					const res = await editSurveyEducation({ id: surveyId, education: editedValue });
					if (res) {
						return toast.success(res.message);
					}
				}
			}
		} catch (error) {
			setIsLoading(false);
		} finally {
			setIsLoading(false);
		}
	};

	const handleSave = async () => {
		if (!editingProperty) return;
		saveEditedValues(editingProperty);
		const updatedProperties = surveyProperties.map((prop) =>
			prop.id === editingProperty.id ? { ...prop, value: editedValue } : prop
		);
		setSurveyProperties(updatedProperties);
		setTimeout(() => {
			handleDialogClose();
		}, 1000);
	};

	const handleCheckboxChange = (value: string, isChecked: boolean) => {
		const currentArray = editedValue.split(",").filter((item) => item !== "");
		if (isChecked) {
			if (!currentArray.includes(value)) {
				setEditedValue([...currentArray, value].join(","));
			}
		} else {
			setEditedValue(currentArray.filter((item) => item !== value).join(","));
		}
	};

	// Helper function to render the correct dialog content based on property type
	const renderEditContent = (property: string) => {
		const currentValueArray = editedValue.split(",").filter((item) => item !== "");

		switch (property) {
			case "Gender":
				return (
					<RadioGroup onValueChange={setEditedValue} value={editedValue}>
						<div className="flex items-center space-x-2 ">
							<RadioGroupItem value="All gender" id="all-genders" className="cursor-pointer" />
							<Label htmlFor="all-genders" className="cursor-pointer">
								All genders
							</Label>
						</div>
						<div className="flex items-center space-x-2 ">
							<RadioGroupItem value="Male" id="male" className="cursor-pointer" />
							<Label htmlFor="male" className="cursor-pointer">
								Male
							</Label>
						</div>
						<div className="flex items-center space-x-2 ">
							<RadioGroupItem value="Female" id="female" className="cursor-pointer" />
							<Label htmlFor="female" className="cursor-pointer">
								Female
							</Label>
						</div>
					</RadioGroup>
				);
			case "State":
				return (
					<div className="flex flex-col gap-2 max-h-60 overflow-y-auto pr-2">
						<div className="flex items-center space-x-2">
							<Checkbox
								id="all-states"
								checked={
									currentValueArray.includes("All states") ||
									(statesOfNigeria.length > 0 &&
										currentValueArray.length === statesOfNigeria.length)
								}
								onCheckedChange={(isChecked: boolean) => {
									if (isChecked) {
										setEditedValue(statesOfNigeria.join(","));
									} else {
										setEditedValue("");
									}
								}}
							/>
							<Label htmlFor="all-states">All states</Label>
						</div>
						{statesOfNigeria.map((state) => (
							<div key={state} className="flex items-center space-x-2">
								<Checkbox
									id={state}
									checked={currentValueArray.includes(state)}
									onCheckedChange={(isChecked: boolean) =>
										handleCheckboxChange(state, isChecked)
									}
								/>
								<Label htmlFor={state}>{state}</Label>
							</div>
						))}
					</div>
				);
			case "Settlement":
				return (
					<RadioGroup onValueChange={setEditedValue} value={editedValue}>
						<div className="flex items-center space-x-2">
							<RadioGroupItem value="All settlement types" id="all-settlements" />
							<Label className="cursor-pointer" htmlFor="all-settlements">
								All settlement types
							</Label>
						</div>
						<div className="flex items-center space-x-2">
							<RadioGroupItem value="Urban" id="urban" />
							<Label className="cursor-pointer" htmlFor="urban">
								Urban
							</Label>
						</div>
						<div className="flex items-center space-x-2">
							<RadioGroupItem value="Rural" id="rural" />
							<Label className="cursor-pointer" htmlFor="rural">
								Rural
							</Label>
						</div>
					</RadioGroup>
				);
			case "Monthly Income":
				return (
					<div className="flex flex-col gap-2">
						<div className="flex items-center space-x-2">
							<Checkbox
								id="all-income-levels"
								checked={
									currentValueArray.includes("All income levels") ||
									(monthlyIncomeOptions.length > 0 &&
										currentValueArray.length === monthlyIncomeOptions.length)
								}
								onCheckedChange={(isChecked: boolean) => {
									if (isChecked) {
										setEditedValue(monthlyIncomeOptions.join(","));
									} else {
										setEditedValue("");
									}
								}}
							/>
							<Label htmlFor="all-income-levels">All income levels</Label>
						</div>
						{monthlyIncomeOptions.map((option) => (
							<div key={option} className="flex items-center space-x-2">
								<Checkbox
									id={option}
									checked={currentValueArray.includes(option)}
									onCheckedChange={(isChecked: boolean) =>
										handleCheckboxChange(option, isChecked)
									}
								/>
								<Label htmlFor={option}>{option}</Label>
							</div>
						))}
					</div>
				);
			case "Age group":
				return (
					<div className="flex flex-col gap-2">
						<div className="flex items-center space-x-2">
							<Checkbox
								id="all-age-group"
								checked={
									currentValueArray.includes("All age groups") ||
									(ageGroupOptions.length > 0 &&
										currentValueArray.length === ageGroupOptions.length)
								}
								onCheckedChange={(isChecked: boolean) => {
									if (isChecked) {
										setEditedValue(ageGroupOptions.join(","));
									} else {
										setEditedValue("");
									}
								}}
							/>
							<Label htmlFor="all-age-group">All age groups</Label>
						</div>
						{ageGroupOptions.map((option) => (
							<div key={option} className="flex items-center space-x-2">
								<Checkbox
									id={option}
									checked={currentValueArray.includes(option)}
									onCheckedChange={(isChecked: boolean) =>
										handleCheckboxChange(option, isChecked)
									}
								/>
								<Label htmlFor={option}>{option}</Label>
							</div>
						))}
					</div>
				);
			case "Education":
				return (
					<div className="flex flex-col gap-2 max-h-60 overflow-y-auto pr-2">
						<div className="flex items-center space-x-2">
							<Checkbox
								id="all-levels"
								checked={
									currentValueArray.includes("All levels") ||
									(educationOptions.length > 0 &&
										currentValueArray.length === educationOptions.length)
								}
								onCheckedChange={(isChecked: boolean) => {
									if (isChecked) {
										setEditedValue(educationOptions.join(","));
									} else {
										setEditedValue("");
									}
								}}
							/>
							<Label htmlFor="all-levels">All levels</Label>
						</div>
						{educationOptions.map((option) => (
							<div key={option} className="flex items-center space-x-2">
								<Checkbox
									id={option}
									checked={currentValueArray.includes(option)}
									onCheckedChange={(isChecked: boolean) =>
										handleCheckboxChange(option, isChecked)
									}
								/>
								<Label htmlFor={option}>{option}</Label>
							</div>
						))}
					</div>
				);
			default:
				return <p>Editing not available for this property.</p>;
		}
	};

	const handleMakePayment = (data: FormValues) => {
		console.log(data);
	};

	const handleCloseModal = () => {
		onClose();
	};

	const payStackPublicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || "";

	const config = {
		reference: new Date().getTime().toString(),
		email: loggedInUser?.email,
		amount: estimatedBill * 100,
		publicKey: payStackPublicKey,
	};

	// Initialize the hook
	const initializePayment = usePaystackPayment(config);

	const handlePayment = (data: FormValues) => {
		console.log(data);
		initializePayment({
			onSuccess: async (reference: any) => {
				toast.success(`Payment Successful!: ${reference}`);
				try {
					const data = {
						survey_id: surveyId,
						reference: reference?.reference,
						amount: `${estimatedBill}`,
					};

					//     const response = await axios.get(
					//       `https://api.paystack.co/transaction/verify/${reference}`,
					//       {
					//         headers: {
					//           Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`, // Secret key only!
					//           "Content-Type": "application/json",
					//         },
					//       }
					//     );

					//     const data = response.data;
					//  amount: data.data.amount

					const purePaystack = {
						survey_id: surveyId,
						payment_reference: reference?.reference,
						use_points: false,
					};
					const partialPayment = {
						survey_id: surveyId,
						payment_reference: reference?.reference,
						use_points: true,
					};
					const fullPoints = {
						survey_id: surveyId,
						payment_reference: reference?.reference,
						use_points: true,
					};

					const isPurePaystack = balance >= estimatedBill;
					const isPartialPayment = askCoins > 0 && balance < estimatedBill;
					const isFullPoints = askCoins > 0 && balance <= 0;
					const dataToSend = isPurePaystack
						? purePaystack
						: isPartialPayment
						? partialPayment
						: fullPoints;
					const fund = await fundSurvey(dataToSend);
					// const fund = await fundSurvey(data);
					if (fund) {
						const res = await sendSurvey({
							data: { survey_id: localStorage.surveyId },
						});
						if (res) {
							toast.success("Survey funded and submitted successfully!");
							router.push("/dashboard");
						} else if (!res) {
							toast.error(`Failed to submit survey!`);
						}
					}
				} catch (error) {
					console.log(error);
					toast.error(`Something went wrong!: ${error}`);
				}
			},
			onClose: () => {
				console.log("Payment closed");
			},
		});
	};

	return (
		<>
			<Dialog open={isOpen} onOpenChange={handleCloseModal}>
				<DialogContent className="sm:max-w-[550px] bg-white z-50 rounded-sm px-8">
					{isCheckoutLoading ? (
						<>
							<div className="w-full flex items-center justify-center py-[200px]">
								<Loader2 className="animate-spin h-[60px] w-[60px] mr-2 text-primary" />
							</div>
						</>
					) : (
						<>
							<DialogHeader className="">
								<DialogTitle className="text-center text-2xl font-bold text-black">
									<p className="text-3xl font-bold text-center text-gray-800">Checkout</p>
								</DialogTitle>
							</DialogHeader>
							<form
								onSubmit={handleSubmit(handlePayment)}
								className="flex flex-col items-center gap-5 py-2"
							>
								<div className="w-full flex flex-col gap-1 space-y-2">
									<h2 className="text-lg font-semibold text-gray-900">Survey Details</h2>
									<div className="flex items-center space-x-2">
										<p className=" text-gray-700 font-semibold">Survey name:</p>
										<span className="text-gray-600">
											{surveyPropertyDetails?.survey_name}
										</span>
									</div>
									<div className="flex items-center space-x-2">
										<p className=" text-gray-700 font-semibold">Question limit:</p>
										<span className="text-gray-600">
											{surveyPropertyDetails?.question_range}
										</span>
									</div>
								</div>

								<div className="rounded-lg overflow-hidden w-full">
									<Table className="table-auto border-collapse border-0 w-full ">
										<TableHeader className="bg-gray-100">
											<TableRow className="border-0 h-14 px-1">
												<TableHead className="w-1/2 font-semibold text-gray-700">
													Survey property
												</TableHead>
												<TableHead className="w-1/2 font-semibold text-gray-700">
													Value
												</TableHead>
												<TableHead className="w-1/5 font-semibold text-gray-700 text-right">
													Action
												</TableHead>
											</TableRow>
										</TableHeader>
										<TableBody className="border">
											{surveyProperties.map((prop) => (
												<TableRow className="h-14 px-2" key={prop.id}>
													<TableCell className="font-medium text-gray-800 border-0">
														{prop.property}
													</TableCell>
													<TableCell className="text-gray-600 border-0 whitespace-normal break-words">
														{prop.property === "State" &&
														prop.value === statesOfNigeria.join(",")
															? "All states"
															: prop.property === "Monthly Income" &&
															  prop.value ===
																	monthlyIncomeOptions.join(",")
															? "All income levels"
															: prop.property === "Age Group" &&
															  prop.value === ageGroupOptions.join(",")
															? "All age groups"
															: prop.property === "Education" &&
															  prop.value === educationOptions.join(",")
															? "All education levels"
															: prop.value}
													</TableCell>
													<TableCell className="text-right border-0">
														<Button
															onClick={() => handleEditClick(prop)}
															type="button"
															variant="link"
															className="text-primary hover:text-primary/95 p-0 h-auto cursor-pointer"
														>
															Edit
														</Button>
													</TableCell>
												</TableRow>
											))}
										</TableBody>
									</Table>

									<div className="w-full mt-4 flex items-end justify-end space-y-2 flex-col">
										<p className="text-xl font-bold">Estimated Bill: N{estimatedBill}</p>
										<p className="text-md">Estimated Ask Coins: {estimatedAskCoins}</p>
									</div>

									{balance < estimatedBill && askCoins < estimatedAskCoins && (
										<div className="w-full mt-4 flex items-center justify-center">
											<p className="text-xl font-bold text-center text-red-400">
												Insufficient Fund
											</p>
										</div>
									)}
								</div>
								<div className="w-full mt-2 space-y-3">
									{/* <Button
										type="button"
										className="bg-primary hover:bg-primary/90 text-white cursor-pointer px-8 py-5 rounded-sm w-full"
										onClick={() => handlePayment()}
									>
										Add money to wallet
									</Button> */}
									<Button
										type="submit"
										className="bg-primary hover:bg-primary/90 text-white cursor-pointer px-8 py-5 rounded-sm w-full"
									>
										Make Payment / Fund Survey
									</Button>
								</div>
							</form>
						</>
					)}
				</DialogContent>
			</Dialog>

			<Dialog open={!!editingProperty} onOpenChange={handleDialogClose}>
				<DialogContent className="sm:max-w-[425px]">
					<DialogHeader>
						<DialogTitle>Edit {editingProperty?.property}</DialogTitle>
					</DialogHeader>
					<div className="space-y-4 py-4">
						{editingProperty && renderEditContent(editingProperty.property)}
					</div>
					<DialogFooter>
						<Button
							onClick={handleSave}
							className="bg-primary hover:bg-primary/90 text-white cursor-pointer"
						>
							{isLoading ? (
								<>
									<Loader2 className="animate-spin h-4.5 w-4.5 mr-2" />
									Saving...
								</>
							) : (
								<>Save</>
							)}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</>
	);
};

export default CheckoutModal;
