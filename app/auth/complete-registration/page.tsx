"use client";

import type { Metadata } from "next";
import React, { useRef, useState, useTransition } from "react";
import Image from "next/image";
import AuthImage from "@/public/assets/images/auth/auth-img.png";
import ThemeLogo from "@/components/shared/theme-logo";
import { StaticImg } from "@/types/static-image";
import LoginForm from "@/components/auth/login-form";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { completeRegisterSchema } from "@/lib/zod";
import z from "zod";
import { useLoading } from "@/contexts/LoadingContext";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff, Loader2, LocateIcon, Lock, Mail, MapPin, Phone, Tag, User } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { registerBusiness } from "@/config/auth-actions";
import { useRouter, useSearchParams } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
	ageGroupOptions,
	educationOptions,
	genderOptions,
	lgasOfNigeria,
	monthlyIncomeOptions,
	settlemetTypeOptions,
	sponsorTypes,
	statesOfNigeria,
} from "@/utils/constants";

const metadata: Metadata = {
	title: "Login & Create Account | SurveyPlus Respondents Admin Dashboard",
	description: "Login to user account and get started with the SurveyPlus Respondents Admin Dashboard",
};

const ConpleteRegistration = () => {
	const router = useRouter();
	const [showPassword, setShowPassword] = useState(false);
	const [isPending, startTransition] = useTransition();
	const { loading, setLoading } = useLoading();
	const formRef = useRef<HTMLFormElement>(null);
	const searchParams = useSearchParams();
	const email = searchParams.get("email");

	const form = useForm<z.infer<typeof completeRegisterSchema>>({
		resolver: zodResolver(completeRegisterSchema),
		defaultValues: {
			name: "",
			gender: "",
			email: email || "",
			phoneNumber: "",
			state: "",
			lga: "",
			password: "",
			confirmPassword: "",
			ageGroup: "",
			settlementArea: "",
			monthlyIncome: "",
			educationLevel: "",
		},
	});

	const onSubmit = async (values: z.infer<typeof completeRegisterSchema>) => {
		const formData = new FormData();
		formData.append("full_name", values.name);
		formData.append("email", values.email);
		formData.append("phone", values.phoneNumber);
		formData.append("state", values.state);
		formData.append("lga", values.lga);
		formData.append("gender", values.gender);
		formData.append("password", values.password);
		//
		formData.append("password", values.password);
		formData.append("password", values.password);
		formData.append("password", values.password);
		formData.append("password", values.password);
		//

		try {
			setLoading(true);
			const res = await registerBusiness(formData);
			if (res) {
				setLoading(false);
				toast.success("Registration Successful");
				setTimeout(() => {
					router.push("/auth/login");
					form.reset();
				}, 500);
			}
		} catch (error) {
			setLoading(false);
		}
	};

	const { control, watch } = form;
	// Watch the value of the 'state' field
	const selectedState = watch("state");
	const availableLgas = selectedState ? lgasOfNigeria[selectedState] || [] : [];

	return (
		<section className="p-10 bg-gradient-to-tr from-[#249B00] to-[#9CE77A] min-h-screen w-full flex items-center justify-center">
			<section className="bg-white dark:bg-slate-900 flex flex-wrap rounded-xl p-10 w-full">
				<div className="w-full flex flex-col items-center">
					<div className="">
						<ThemeLogo />
					</div>
					<h6 className="text-primary text-center font-bold">Complete Respondent Sign up</h6>
				</div>
				<div className="w-full flex justify-center">
					<Form {...form}>
						<form
							ref={formRef}
							onSubmit={form.handleSubmit(onSubmit)}
							className="space-y-5 w-full max-w-3xl"
						>
							{/* Email Field */}
							<div className="w-full">
								<Label htmlFor="name" className="text-black dark:text-white mb-3">
									Name:
								</Label>
								<FormField
									control={form.control}
									name="name"
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<div className="relative">
													<User className="absolute start-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-700 dark:text-neutral-200" />
													<Input
														{...field}
														type="name"
														placeholder="Deefrent Media"
														name="name"
														className="ps-13 pe-12 h-14 rounded-xl bg-neutral-100 dark:bg-slate-800 border border-neutral-300 dark:border-slate-700 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 !shadow-none !ring-0"
														disabled={loading}
													/>
												</div>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>

							<div className="w-full">
								<Label htmlFor="gender" className="text-black dark:text-white mb-3">
									Gender:
								</Label>
								<FormField
									control={form.control}
									name="gender"
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<div className="relative">
													<Tag className="absolute start-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-700 dark:text-neutral-200" />
													<Select
														onValueChange={field.onChange}
														value={field.value}
													>
														<SelectTrigger className="w-full ps-13 pe-6 py-6 rounded-xl bg-neutral-100 dark:bg-slate-800 border border-neutral-300 dark:border-slate-700 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 !shadow-none !ring-0 cursor-pointer">
															<SelectValue placeholder="Select Gender" />
														</SelectTrigger>
														<SelectContent>
															{genderOptions.map((type) => (
																<SelectItem
																	className="cursor-pointer"
																	key={type}
																	value={type}
																>
																	{type}
																</SelectItem>
															))}
														</SelectContent>
													</Select>
												</div>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>

							<div className="w-full">
								<Label htmlFor="email" className="text-black dark:text-white mb-3">
									Email:
								</Label>
								<FormField
									control={form.control}
									name="email"
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<div className="relative">
													<Mail className="absolute start-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-700 dark:text-neutral-200" />
													<Input
														{...field}
														type="email"
														placeholder="Deefrent@deefrent.com"
														name="email"
														className="ps-13 pe-12 h-14 rounded-xl bg-neutral-100 dark:bg-slate-800 border border-neutral-300 dark:border-slate-700 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 !shadow-none !ring-0"
														disabled={loading}
													/>
												</div>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>

							<div className="w-full">
								<Label htmlFor="phoneNumber" className="text-black dark:text-white mb-3">
									Phone Number:
								</Label>
								<FormField
									control={form.control}
									name="phoneNumber"
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<div className="relative">
													<Phone className="absolute start-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-700 dark:text-neutral-200" />
													<Input
														{...field}
														type="phoneNumber"
														placeholder="+234 80 8745 2365"
														name="phoneNumber"
														className="ps-13 pe-12 h-14 rounded-xl bg-neutral-100 dark:bg-slate-800 border border-neutral-300 dark:border-slate-700 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 !shadow-none !ring-0"
														disabled={loading}
													/>
												</div>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>

							<div className="w-full">
								<Label htmlFor="state" className="text-black dark:text-white mb-3">
									State:
								</Label>
								<FormField
									control={form.control}
									name="state"
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<div className="relative">
													<MapPin className="absolute start-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-700 dark:text-neutral-200" />
													<Select
														onValueChange={(value) => {
															field.onChange(value);
															form.setValue("lga", "");
														}}
														value={field.value}
													>
														<SelectTrigger className="w-full ps-13 pe-6 py-6 rounded-xl bg-neutral-100 dark:bg-slate-800 border border-neutral-300 dark:border-slate-700 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 !shadow-none !ring-0 cursor-pointer">
															<SelectValue placeholder="Select a state" />
														</SelectTrigger>
														<SelectContent>
															{statesOfNigeria.map((state) => (
																<SelectItem
																	className="cursor-pointer"
																	key={state}
																	value={state}
																>
																	{state}
																</SelectItem>
															))}
														</SelectContent>
													</Select>
												</div>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>

							<div className="w-full">
								<Label htmlFor="lga" className="text-black dark:text-white mb-3">
									Local Government:
								</Label>
								<FormField
									control={form.control}
									name="lga"
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<div className="relative">
													<MapPin className="absolute start-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-700 dark:text-neutral-200" />
													<Select
														onValueChange={field.onChange}
														value={field.value}
														disabled={!form.getValues("state")}
													>
														<SelectTrigger className="w-full ps-13 pe-6 py-6 rounded-xl bg-neutral-100 dark:bg-slate-800 border border-neutral-300 dark:border-slate-700 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 !shadow-none !ring-0 cursor-pointer">
															<SelectValue placeholder="Select an LGA" />
														</SelectTrigger>
														<SelectContent>
															{availableLgas.length > 0 ? (
																availableLgas.map((lga) => (
																	<SelectItem
																		className="cursor-pointer"
																		key={lga}
																		value={lga}
																	>
																		{lga}
																	</SelectItem>
																))
															) : (
																<SelectItem disabled value="no_lga">
																	No LGAs found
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
							</div>

							{/*  */}
							{/*  */}
							{/*  */}
							{/*  */}
							{/*  */}
							<div className="w-full">
								<Label htmlFor="ageGroup" className="text-black dark:text-white mb-3">
									Age Group:
								</Label>
								<FormField
									control={form.control}
									name="ageGroup"
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<div className="relative">
													<Tag className="absolute start-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-700 dark:text-neutral-200" />
													<Select
														onValueChange={field.onChange}
														value={field.value}
													>
														<SelectTrigger className="w-full ps-13 pe-6 py-6 rounded-xl bg-neutral-100 dark:bg-slate-800 border border-neutral-300 dark:border-slate-700 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 !shadow-none !ring-0 cursor-pointer">
															<SelectValue placeholder="Select Gender" />
														</SelectTrigger>
														<SelectContent>
															{ageGroupOptions.map((type) => (
																<SelectItem
																	className="cursor-pointer"
																	key={type}
																	value={type}
																>
																	{type}
																</SelectItem>
															))}
														</SelectContent>
													</Select>
												</div>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>
							<div className="w-full">
								<Label htmlFor="settlementArea" className="text-black dark:text-white mb-3">
									Settlemrnt Area:
								</Label>
								<FormField
									control={form.control}
									name="settlementArea"
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<div className="relative">
													<Tag className="absolute start-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-700 dark:text-neutral-200" />
													<Select
														onValueChange={field.onChange}
														value={field.value}
													>
														<SelectTrigger className="w-full ps-13 pe-6 py-6 rounded-xl bg-neutral-100 dark:bg-slate-800 border border-neutral-300 dark:border-slate-700 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 !shadow-none !ring-0 cursor-pointer">
															<SelectValue placeholder="Select Gender" />
														</SelectTrigger>
														<SelectContent>
															{settlemetTypeOptions.map((type) => (
																<SelectItem
																	className="cursor-pointer"
																	key={type}
																	value={type}
																>
																	{type}
																</SelectItem>
															))}
														</SelectContent>
													</Select>
												</div>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>
							<div className="w-full">
								<Label htmlFor="monthlyIncome" className="text-black dark:text-white mb-3">
									Monthly Income:
								</Label>
								<FormField
									control={form.control}
									name="monthlyIncome"
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<div className="relative">
													<Tag className="absolute start-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-700 dark:text-neutral-200" />
													<Select
														onValueChange={field.onChange}
														value={field.value}
													>
														<SelectTrigger className="w-full ps-13 pe-6 py-6 rounded-xl bg-neutral-100 dark:bg-slate-800 border border-neutral-300 dark:border-slate-700 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 !shadow-none !ring-0 cursor-pointer">
															<SelectValue placeholder="Select Gender" />
														</SelectTrigger>
														<SelectContent>
															{monthlyIncomeOptions.map((type) => (
																<SelectItem
																	className="cursor-pointer"
																	key={type}
																	value={type}
																>
																	{type}
																</SelectItem>
															))}
														</SelectContent>
													</Select>
												</div>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>
							<div className="w-full">
								<Label htmlFor="educationLevel" className="text-black dark:text-white mb-3">
									Education Level:
								</Label>
								<FormField
									control={form.control}
									name="educationLevel"
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<div className="relative">
													<Tag className="absolute start-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-700 dark:text-neutral-200" />
													<Select
														onValueChange={field.onChange}
														value={field.value}
													>
														<SelectTrigger className="w-full ps-13 pe-6 py-6 rounded-xl bg-neutral-100 dark:bg-slate-800 border border-neutral-300 dark:border-slate-700 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 !shadow-none !ring-0 cursor-pointer">
															<SelectValue placeholder="Select Gender" />
														</SelectTrigger>
														<SelectContent>
															{educationOptions.map((type) => (
																<SelectItem
																	className="cursor-pointer"
																	key={type}
																	value={type}
																>
																	{type}
																</SelectItem>
															))}
														</SelectContent>
													</Select>
												</div>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>
							{/*  */}
							{/*  */}
							{/*  */}
							{/*  */}
							{/*  */}
							{/*  */}

							<div className="w-full">
								<Label htmlFor="password" className="text-black dark:text-white mb-3">
									Password
								</Label>
								<FormField
									control={form.control}
									name="password"
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<div className="relative">
													<Lock className="absolute start-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-700 dark:text-neutral-200" />
													<Input
														{...field}
														type={showPassword ? "text" : "password"}
														placeholder="Password"
														name="password"
														className="ps-13 pe-12 h-14 rounded-xl bg-neutral-100 dark:bg-slate-800 border border-neutral-300 dark:border-slate-700 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 !shadow-none !ring-0"
														disabled={loading}
													/>
													<Button
														type="button"
														onClick={() => setShowPassword(!showPassword)}
														className="absolute right-4 top-1/2 transform -translate-y-1/2 !p-0 bg-transparent hover:bg-transparent text-muted-foreground h-[unset]"
													>
														{showPassword ? (
															<EyeOff className="w-5 h-5" />
														) : (
															<Eye className="w-5 h-5" />
														)}
													</Button>
												</div>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>

							<div className="w-full">
								<Label htmlFor="confirmPassword" className="text-black dark:text-white mb-3">
									Confirm Password
								</Label>
								<FormField
									control={form.control}
									name="confirmPassword"
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<div className="relative">
													<Lock className="absolute start-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-700 dark:text-neutral-200" />
													<Input
														{...field}
														type={showPassword ? "text" : "password"}
														placeholder="Password"
														name="confirmPassword"
														className="ps-13 pe-12 h-14 rounded-xl bg-neutral-100 dark:bg-slate-800 border border-neutral-300 dark:border-slate-700 focus:border-primary/50 dark:focus:border-primary/50 focus-visible:border-primary/50 !shadow-none !ring-0"
														disabled={loading}
													/>
													<Button
														type="button"
														onClick={() => setShowPassword(!showPassword)}
														className="absolute right-4 top-1/2 transform -translate-y-1/2 !p-0 bg-transparent hover:bg-transparent text-muted-foreground h-[unset]"
													>
														{showPassword ? (
															<EyeOff className="w-5 h-5" />
														) : (
															<Eye className="w-5 h-5" />
														)}
													</Button>
												</div>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>

							{/* Submit Button */}
							<Button
								type="submit"
								className="w-full rounded-lg h-[52px] text-sm mt-2"
								disabled={loading || isPending}
							>
								{loading || isPending ? (
									<>
										<Loader2 className="animate-spin h-4.5 w-4.5 mr-2" />
										Signing up...
									</>
								) : (
									"Sign Up"
								)}
							</Button>
						</form>
					</Form>
				</div>
			</section>
		</section>
	);
};

export default ConpleteRegistration;
