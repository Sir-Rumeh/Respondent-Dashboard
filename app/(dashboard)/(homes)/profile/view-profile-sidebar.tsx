"use client";

import { Card, CardContent } from "@/components/ui/card";
import React, { useState } from "react";
import { handleProfileUpdate } from "./actions/handleProfileUpdate";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import AvatarUpload from "./avatar-upload";
import { useUser } from "@/contexts/UserContext";
import EditIconSVG from "@/public/assets/svgs/EditIcon";
import { Copy, EditIcon, Loader2, SaveIcon, SaveOff, Tag } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { lgasOfNigeria, sponsorTypes, statesOfNigeria } from "@/utils/constants";
import { updateProfileSchema } from "@/lib/zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { updateLocation, updatePhoneNumber, updateSponsorType } from "@/config/profile-actions";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";

const ViewProfileSidebar = () => {
	const [copied, setCopied] = useState(false);
	const [isEditingSponsorType, setIsEditingSponsorType] = useState<boolean>(false);
	const [isEditingLocation, setIsEditingLocation] = useState<boolean>(false);
	const [isEditingPhoneNumber, setIsEditingPhoneNumber] = useState<boolean>(false);
	const { loggedInUser } = useUser();
	const [loading, setLoading] = useState<boolean>(false);
	const form = useForm<z.infer<typeof updateProfileSchema>>({
		resolver: zodResolver(updateProfileSchema),
		defaultValues: {
			name: `${loggedInUser?.firstname} ${loggedInUser?.lastname}` || "",
			sponsorType: loggedInUser?.sponsor_type || "",
			email: loggedInUser?.email || "",
			number: loggedInUser?.phone_number || "",
			state: loggedInUser?.state || "",
			lga: loggedInUser?.lga || "",
		},
	});

	const onSubmit = async (values: z.infer<typeof updateProfileSchema>) => {
		console.log("hello");
		try {
			setLoading(true);
			const updateSponsorTypeRes = await updateSponsorType({ sponsor_type: values.sponsorType });
			const updateLocationRes = await updateLocation({ state: values.state, lga: values.lga });
			const updatePhoneNumberRes = await updatePhoneNumber({ phone_number: values.number });
			setLoading(false);
			if (updateSponsorTypeRes) {
				toast.success("Sponsor type updated successfully!");
			}
			if (updateLocationRes) {
				toast.success("Location updated successfully!");
			}
			if (updatePhoneNumberRes) {
				toast.success("Phone number updated successfully!");
			}
		} catch (error) {
			setLoading(false);
		}
	};

	const handleCopy = async () => {
		try {
			await navigator.clipboard.writeText(loggedInUser?.referral_link || "referralCode");
			setCopied(true);
			setTimeout(() => {
				setCopied(false);
			}, 2000);
		} catch (err) {
			console.error("Failed to copy referral code", err);
		}
	};

	const { control, watch } = form;
	// Watch the value of the 'state' field
	const selectedState = watch("state");
	const availableLgas = selectedState ? lgasOfNigeria[selectedState] || [] : [];

	return (
		<div className="user-grid-card relative border border-slate-200 dark:border-slate-600 rounded-2xl overflow-hidden bg-white dark:bg-[#273142] h-full">
			<div
				className="w-full h-[200px] bg-cover bg-center relative"
				style={{ backgroundImage: "url('assets/images/user-grid/user-grid-bg1.png')" }}
			>
				<div className="text-center border-b border-slate-200 dark:border-slate-600 absolute left-1/2 -translate-x-1/2 top-[100px] w-full">
					<div className="flex justify-center items-center relative">
						<AvatarUpload currentProfilePic={loggedInUser?.profile_pic || ""} />
					</div>
					<h6 className="mb-0 mt-4">{`${loggedInUser?.firstname} ${loggedInUser?.lastname}`}</h6>
					<span className="text-secondary-light mb-4">{`${loggedInUser?.email}`}</span>
				</div>
			</div>

			<div className="mt-[200px]">
				<div className="mt-6">
					<div className="col-span-12 lg:col-span-8">
						<Card className="card">
							<CardContent className="px-0">
								<div>
									<Form {...form}>
										<form onSubmit={form.handleSubmit(onSubmit)}>
											{/* <div className="grid grid-cols-1 sm:grid-cols-12 gap-x-6 md:px-6"> */}
											<div className="flex flex-col items-center gap-x-6 md:px-6">
												<div className="w-full max-w-xl relative">
													{/*  */}

													<div className="mb-5">
														<Label
															htmlFor="basicInput"
															className="text-black dark:text-white mb-3"
														>
															Full Name:
														</Label>
														<FormField
															control={form.control}
															name="name"
															render={({ field }) => (
																<FormItem>
																	<FormControl>
																		<div className="relative">
																			<Input
																				{...field}
																				type="name"
																				placeholder="Enter Full Name"
																				name="name"
																				className="disabled:bg-gray-100 disabled:opacity-100 disabled:border-gray-400 border border-primary/50 px-5 dark:border-primary/50 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 h-12 rounded-md !shadow-none !ring-0"
																				disabled
																			/>
																		</div>
																	</FormControl>
																	<FormMessage />
																</FormItem>
															)}
														/>
													</div>
												</div>

												<div className="w-full max-w-xl relative">
													<div className="mb-5">
														<Label
															htmlFor="gender"
															className="text-black dark:text-white mb-3"
														>
															Gender:
														</Label>
														<Input
															name="gender"
															type="text"
															id="gender"
															value={` ${loggedInUser?.gender}`}
															placeholder="Enter Gender"
															disabled
															className="disabled:bg-gray-100 disabled:opacity-100 disabled:border-gray-400 border border-primary/50 px-5 dark:border-primary/50 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 h-12 rounded-md !shadow-none !ring-0"
														/>
													</div>
												</div>

												<div className="w-full max-w-xl relative">
													<div className="mb-5">
														<Label
															htmlFor="email"
															className="text-black dark:text-white mb-3"
														>
															Email:
														</Label>
														<Input
															name="email"
															type="text"
															id="email"
															value={` ${loggedInUser?.email}`}
															placeholder="Enter Email"
															disabled
															className="disabled:bg-gray-100 disabled:opacity-100 disabled:border-gray-400 border border-primary/50 px-5 dark:border-primary/50 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 h-12 rounded-md !shadow-none !ring-0"
														/>
													</div>
												</div>
												<div className="w-full max-w-xl relative">
													<div className="mb-5">
														<Label
															htmlFor="number"
															className="text-black dark:text-white mb-3"
														>
															Phone Number:
														</Label>

														{isEditingPhoneNumber ? (
															<FormField
																control={form.control}
																name="number"
																render={({ field }) => (
																	<FormItem>
																		<FormControl>
																			<Input
																				name="number"
																				type="tel"
																				id="number"
																				onChange={
																					field.onChange
																				}
																				value={field.value}
																				placeholder="Enter phone number"
																				className="disabled:bg-gray-100 disabled:opacity-100 disabled:border-gray-400 border border-primary/50 px-5 dark:border-primary/50 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 h-12 rounded-md !shadow-none !ring-0"
																			/>
																		</FormControl>
																		<FormMessage />
																	</FormItem>
																)}
															/>
														) : (
															<Input
																name="number"
																type="tel"
																id="number"
																value={` ${loggedInUser?.phone_number}`}
																placeholder="Enter phone number"
																disabled={!isEditingPhoneNumber}
																className="disabled:bg-gray-100 disabled:opacity-100 disabled:border-gray-400 border border-primary/50 px-5 dark:border-primary/50 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 h-12 rounded-md !shadow-none !ring-0"
															/>
														)}
													</div>
													<button
														onClick={() =>
															setIsEditingPhoneNumber(
																!isEditingPhoneNumber
															)
														}
														className="cursor-pointer absolute top-[40%] -right-10"
													>
														{isEditingPhoneNumber ? (
															<SaveOff />
														) : (
															<EditIcon />
														)}
													</button>
												</div>
												<div className="w-full max-w-xl relative">
													<div className="mb-5">
														<Label
															htmlFor="state"
															className="text-black dark:text-white mb-3"
														>
															State:
														</Label>

														{isEditingLocation ? (
															<FormField
																control={form.control}
																name="state"
																render={({ field }) => (
																	<FormItem>
																		<FormControl>
																			<div className="relative">
																				<Select
																					onValueChange={(
																						value
																					) => {
																						field.onChange(
																							value
																						);
																						form.setValue(
																							"lga",
																							""
																						);
																					}}
																					value={
																						field.value
																					}
																				>
																					<SelectTrigger className="w-full ps-13 pe-6 py-6 rounded-xl bg-neutral-100 dark:bg-slate-800 border border-neutral-300 dark:border-slate-700 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 !shadow-none !ring-0 cursor-pointer">
																						<SelectValue placeholder="Select a state" />
																					</SelectTrigger>
																					<SelectContent>
																						{statesOfNigeria.map(
																							(
																								state
																							) => (
																								<SelectItem
																									className="cursor-pointer"
																									key={
																										state
																									}
																									value={
																										state
																									}
																								>
																									{
																										state
																									}
																								</SelectItem>
																							)
																						)}
																					</SelectContent>
																				</Select>
																			</div>
																		</FormControl>
																		<FormMessage />
																	</FormItem>
																)}
															/>
														) : (
															<Input
																name="state"
																type="text"
																id="state"
																value={`${loggedInUser?.state}`}
																placeholder="Enter State"
																disabled={!isEditingLocation}
																className="disabled:bg-gray-100 disabled:opacity-100 disabled:border-gray-400 border border-primary/50 px-5 dark:border-primary/50 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 h-12 rounded-md !shadow-none !ring-0"
															/>
														)}
													</div>
													<button
														onClick={() =>
															setIsEditingLocation(!isEditingLocation)
														}
														className="cursor-pointer absolute top-[40%] -right-10"
													>
														{isEditingLocation ? <SaveOff /> : <EditIcon />}
													</button>
												</div>
												<div className="w-full max-w-xl relative">
													<div className="mb-5">
														<Label
															htmlFor="state"
															className="text-black dark:text-white mb-3"
														>
															Lga:
														</Label>
														{isEditingLocation ? (
															<FormField
																control={form.control}
																name="lga"
																render={({ field }) => (
																	<FormItem>
																		<FormControl>
																			<div className="relative">
																				<Select
																					onValueChange={
																						field.onChange
																					}
																					value={
																						field.value
																					}
																					disabled={
																						!form.getValues(
																							"state"
																						)
																					}
																				>
																					<SelectTrigger className="w-full ps-13 pe-6 py-6 rounded-xl bg-neutral-100 dark:bg-slate-800 border border-neutral-300 dark:border-slate-700 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 !shadow-none !ring-0 cursor-pointer">
																						<SelectValue placeholder="Select an LGA" />
																					</SelectTrigger>
																					<SelectContent>
																						{availableLgas.length >
																						0 ? (
																							availableLgas.map(
																								(
																									lga: any
																								) => (
																									<SelectItem
																										className="cursor-pointer"
																										key={
																											lga
																										}
																										value={
																											lga
																										}
																									>
																										{
																											lga
																										}
																									</SelectItem>
																								)
																							)
																						) : (
																							<SelectItem
																								disabled
																								value="no_lga"
																							>
																								No
																								LGAs
																								found
																							</SelectItem>
																						)}
																					</SelectContent>
																				</Select>
																			</div>
																		</FormControl>
																		<FormMessage />
																	</FormItem>
																)}
															/>
														) : (
															<Input
																name="lga"
																type="text"
																id="lga"
																value={`${loggedInUser?.lga}`}
																placeholder="Enter Lga"
																disabled={!isEditingLocation}
																className="disabled:bg-gray-100 disabled:opacity-100 disabled:border-gray-400 border border-primary/50 px-5 dark:border-primary/50 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 h-12 rounded-md !shadow-none !ring-0"
															/>
														)}
													</div>
												</div>
												<div className="w-full max-w-xl relative">
													<div className="mb-5">
														<Label
															htmlFor="ageGroup"
															className="text-black dark:text-white mb-3"
														>
															Age Group:
														</Label>
														<Input
															name="ageGroup"
															type="text"
															id="ageGroup"
															value={` ${loggedInUser?.age_group}`}
															placeholder="Enter Age Group"
															disabled
															className="disabled:bg-gray-100 disabled:opacity-100 disabled:border-gray-400 border border-primary/50 px-5 dark:border-primary/50 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 h-12 rounded-md !shadow-none !ring-0"
														/>
													</div>
												</div>
												<div className="w-full max-w-xl relative">
													<div className="mb-5">
														<Label
															htmlFor="settlementArea"
															className="text-black dark:text-white mb-3"
														>
															Settlement Area:
														</Label>
														<Input
															name="settlementArea"
															type="text"
															id="settlementArea"
															value={` ${loggedInUser?.settlement_area}`}
															placeholder="Enter Settlement Area"
															disabled
															className="disabled:bg-gray-100 disabled:opacity-100 disabled:border-gray-400 border border-primary/50 px-5 dark:border-primary/50 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 h-12 rounded-md !shadow-none !ring-0"
														/>
													</div>
												</div>
												<div className="w-full max-w-xl relative">
													<div className="mb-5">
														<Label
															htmlFor="monthlyIncome"
															className="text-black dark:text-white mb-3"
														>
															Monthly Income:
														</Label>
														<Input
															name="monthlyIncome"
															type="text"
															id="monthlyIncome"
															value={` ${loggedInUser?.monthly_income}`}
															placeholder="Enter Monthly Income"
															disabled
															className="disabled:bg-gray-100 disabled:opacity-100 disabled:border-gray-400 border border-primary/50 px-5 dark:border-primary/50 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 h-12 rounded-md !shadow-none !ring-0"
														/>
													</div>
												</div>

												<div className="w-full max-w-xl relative">
													<div className="mb-5">
														<Label
															htmlFor="educationLevel"
															className="text-black dark:text-white mb-3"
														>
															Education Level:
														</Label>
														<Input
															name="educationLevel"
															type="text"
															id="educationLevel"
															value={` ${loggedInUser?.education}`}
															placeholder="Enter Education Level"
															disabled
															className="disabled:bg-gray-100 disabled:opacity-100 disabled:border-gray-400 border border-primary/50 px-5 dark:border-primary/50 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 h-12 rounded-md !shadow-none !ring-0"
														/>
													</div>
												</div>

												<div className="w-full max-w-xl relative">
													<div className="mb-5 relative">
														<Input
															name="referralLink"
															type="text"
															id="referralLink"
															value={` ${loggedInUser?.referral_link}`}
															placeholder="Referral link"
															disabled
															className="disabled:bg-gray-100 disabled:opacity-100 disabled:border-gray-400 border border-primary/50 px-5 dark:border-primary/50 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 h-12 rounded-md !shadow-none !ring-0"
														/>
														<button
															onClick={handleCopy}
															className={`px-4 py-2 rounded-lg text-sm font-medium transition text-primary flex items-center gap-1 cursor-pointer absolute top-2 right-2`}
															type="button"
														>
															<Copy className="h-4 w-4" />
															{copied ? "Copied!" : "Copy link"}
														</button>
													</div>
												</div>

												<div className="w-full flex items-center justify-end ">
													<Button
														type="submit"
														className="rounded-lg h-10 text-sm mt-2 px-10"
														disabled={loading}
													>
														{loading ? (
															<>
																<Loader2 className="animate-spin h-4.5 w-4.5 mr-2" />
																Saving Changes...
															</>
														) : (
															"Save"
														)}
													</Button>
												</div>
											</div>
										</form>
									</Form>
								</div>
							</CardContent>
						</Card>
					</div>
				</div>
			</div>
		</div>
	);
};

export default ViewProfileSidebar;
