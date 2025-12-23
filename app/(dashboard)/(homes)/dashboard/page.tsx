/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import type { Metadata } from "next";
import { Suspense, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
	GaugeIcon,
	CheckCircleIcon,
	XCircleIcon,
	Plus,
	EllipsisVertical,
	Search,
	Edit,
	Edit2,
	Edit2Icon,
	Edit3,
	EditIcon,
	Copy,
	CheckCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import EditIconSVG from "@/public/assets/svgs/EditIcon";
import SurveyIconSVG from "@/public/assets/svgs/SurveyIcon";
import NoActiveSurveySVG from "@/public/assets/svgs/NoActiveSurvey";
import CreateSurveyModal from "./create-survey-modal";
import CustomDropdown from "../../components/custom-dropdown";
import { useRouter } from "next/navigation";
import SurveyResultModal from "./survey-result-modal";
import { useUser } from "@/contexts/UserContext";
import { getLoggedInUser } from "@/config/auth-actions";
import { getUserSurveys } from "@/config/survey-actions";
import DashboardSkeleton from "../../components/dashboard-skeleton-loader";
import { useLoading } from "@/contexts/LoadingContext";
import AccountConnectedIcon from "@/public/assets/svgs/AccountConnectedIcon";
import ConnectAccountIcon from "@/public/assets/svgs/ConnectAccountIcon";
import CustomPagination, { PaginationData } from "../../components/custom-pagination";
import WithdrawalModal from "./withdrawal-modal";
import AirtimeTopUpModal from "./airtime-topup-modal";

// export const metadata: Metadata = {
// 	title: "SurveyPlus Respondents Dashboard",
// 	description: "Dashboard for managing and monitoring surveys.",
// };

interface Survey {
	title: string;
	created: string;
	modified: string;
	responses: string;
	questions: number;
	avgTime: string;
	status: number | "Open" | "Closed" | "Draft";
}

const getStatusBadge = (status: Survey["status"]) => {
	switch (status) {
		case 1:
			return (
				<Badge className="bg-[#E2FFD9] text-[#249B00] rounded-tl-none rounded-tr-none rounded-bl-sm rounded-br-sm px-3 py-1 text-xs">
					Open
				</Badge>
			);
		case 0:
			return (
				<Badge className="bg-[#FFDEDE] text-[#820000] rounded-tl-none rounded-tr-none rounded-bl-sm rounded-br-sm px-3 py-1 text-xs">
					Closed
				</Badge>
			);
		case null:
			return (
				<Badge className="bg-[#FFF1DB] text-[#FF9D00] rounded-tl-none rounded-tr-none rounded-bl-sm rounded-br-sm px-3 py-1 text-xs">
					Draft
				</Badge>
			);
		default:
			return (
				<Badge className="bg-gray-500 text-white rounded-tl-none rounded-tr-none rounded-bl-sm rounded-br-sm px-3 py-1 text-xs">
					{status}
				</Badge>
			);
	}
};

const getProgressBarColor = (responses: number, neededResponse: number) => {
	const percentage = (responses / neededResponse) * 100;
	if (percentage === 100) return "bg-[#8B1A10]";
	if (percentage > 0) return "bg-[#249B00]";
	return "bg-gray-200";
};

export default function DashboardPage() {
	const [loading, setLoading] = useState(false);
	const [accountConnected, setAccountConnected] = useState(false);
	const { loggedInUser, loadingUser } = useUser();
	const { loading: appLoading } = useLoading();
	const username = `${loggedInUser?.firstname + " " + loggedInUser?.lastname}`;
	const [isCreateSurveyModal, setIsCreateSurveyModal] = useState<boolean>(false);
	const [isSurveyResultModal, setIsSurveyResultModal] = useState<boolean>(false);
	const [isWithdrawModal, setIsWithdrawModal] = useState(false);
	const [isTopUpModal, setIsTopUpModal] = useState(false);

	const [isSurveyLoading, setIsSurveyLoading] = useState<boolean>(false);
	const [surveys, setSurveys] = useState<any[]>();
	const [surveyId, setSurveyId] = useState<number | string>("");
	const router = useRouter();
	const [paginationData, setPaginationData] = useState<PaginationData>({
		pageNumber: 1,
		pageSize: 10,
	});

	const surveyTypes = [
		{ value: "all", label: "All Surveys" },
		{ value: "open", label: "Open" },
		{ value: "closed", label: "Closed" },
		{ value: "draft", label: "Draft" },
	];

	useEffect(() => {
		setLoading(true);
		const fetchSurveys = async () => {
			setIsSurveyLoading(true);
			try {
				const surveyList = await getUserSurveys(1);
				setSurveys(surveyList.data.surveys);
			} catch (err) {
				console.error("Error fetching surveys:", err);
			} finally {
				setIsSurveyLoading(false);
			}
		};
		fetchSurveys();
		setLoading(false);
	}, []);

	const [copied, setCopied] = useState(false);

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

	const isLoading = appLoading || loading || loadingUser || !loggedInUser;

	return (
		<>
			{isLoading ? (
				<DashboardSkeleton />
			) : (
				<div className="bg-background min-h-screen px-6 xl:px-8 ">
					<div className="flex flex-col">
						<div className="flex items-start justify-around gap-6 mt-6">
							<div className="w-[58%] space-y-2 rounded-lg shadow-sm border border-primary/50 bg-primary/6 px-8 py-4">
								<div className="flex justify-between w-full items-center">
									<h5 className="text-primary/80 dark:text-primary/80 ">{`Hi, ${
										username ?? ""
									}`}</h5>
								</div>
								<div className="flex justify-between items-end">
									<div className="flex flex-col gap-1">
										<p>
											Email:{" "}
											<span className="font-semibold">
												{loggedInUser?.email ?? ""}
											</span>{" "}
										</p>
										<span className="font-semibold">
											Refer a friend and earn 10 points:
										</span>{" "}
										<span className="font-extralight text-xs">
											Available after the referred friend completes first survey
										</span>{" "}
									</div>
									<div className="flex items-center gap-4">
										<button
											onClick={handleCopy}
											className={`px-4 py-2 rounded-lg text-sm font-medium transition text-primary flex items-center gap-1 cursor-pointer`}
											type="button"
										>
											<Copy className="h-4 w-4" />
											{copied ? "Copied!" : "Copy referral code"}
										</button>
									</div>
								</div>
							</div>
							<div className="space-y-2 rounded-lg shadow-sm bg-primary p-4 h-30">
								<span className="text-white font-light">Cash balance:</span>
								<h5 className="text-white">
									N{loggedInUser?.wallet === 0 ? "0,000,000:00" : loggedInUser?.wallet}
								</h5>
							</div>
							<div className="space-y-2 rounded-lg shadow-sm bg-primary p-4 text-xs grow wrap">
								<span className="w-full flex items-center gap-1">
									<p className=" text-white font-light">Total Ask coin balance: </p>
									<p className=" text-white font-bold">{loggedInUser?.ask_coins}</p>
								</span>
								<span className="w-full flex items-center gap-1">
									<p className=" text-white font-light">Survey point: </p>
									<p className=" text-white font-bold">{loggedInUser?.points}</p>
								</span>
								<span className="w-full flex items-center gap-1">
									<p className=" text-white font-light">Daily streak points: </p>
									<p className=" text-white font-bold">{loggedInUser?.progress}</p>
								</span>
								<span className="w-full flex items-center gap-1">
									<p className=" text-white font-light">Referral points: </p>
									<p className=" text-white font-bold">{loggedInUser?.redeemable}</p>
								</span>
							</div>
						</div>
						<div className="flex flex-wrap gap-6 mt-6">
							<Card className="bg-primary/6 rounded-lg shadow-sm border border-primary/50 py-5 px-3 flex flex-row  justify-center items-center text-center ">
								<div className="flex flex-col justify-center items-center text-center border-r border-foreground/40 px-12 lg:px-14">
									<CardTitle className="text-2xl font-bold mt-2 text-[#249B00]">
										10
									</CardTitle>
									<CardDescription className="text-sm font-medium text-gray-500">
										Open
									</CardDescription>
								</div>

								<div className="flex flex-col justify-center items-center text-center px-12 lg:px-14">
									<CardTitle className="text-2xl font-bold mt-2 text-[#8B1A10]">
										32
									</CardTitle>
									<CardDescription className="text-sm font-medium text-gray-500">
										Completed
									</CardDescription>
								</div>
							</Card>
							<div className="flex items-center justify-between flex-grow gap-6">
								<Card className="bg-primary/6 rounded-lg shadow-sm border border-primary/50 py-5 px-5 flex flex-col  justify-center items-center text-center w-full">
									<CardTitle className="text-2xl font-bold text-primary mt-2">95%</CardTitle>
									<CardDescription className="text-sm font-medium text-gray-500">
										Completion Rate
									</CardDescription>
								</Card>
								<Card className="bg-primary/6 rounded-lg shadow-sm border border-primary/50 py-5 px-5 flex flex-col  justify-center items-center text-center w-full">
									<CardTitle className="text-2xl font-bold text-primary mt-2">126</CardTitle>
									<CardDescription className="text-sm font-medium text-gray-500">
										Total Survey Taken
									</CardDescription>
								</Card>
								<div className="rounded-lg py-3 px-5 flex flex-col  justify-center items-center text-center w-full space-y-4 relative">
									<div className="flex items-center gap-4 justify-between w-full">
										<Button
											type="button"
											className={cn(
												"bg-transparent border border-primary hover:bg-primary/20 hover:border-none  text-primary rounded-lg px-5"
											)}
											// onClick={() => router.push("/profile")}
										>
											Gift Card
										</Button>
										<Button
											type="button"
											className={cn(
												"bg-transparent border border-primary hover:bg-primary/20 hover:border-none  text-primary rounded-lg px-5"
											)}
											onClick={() => setIsTopUpModal(true)}
										>
											Airtime Top-up
										</Button>
									</div>
									<div className="flex justify-between w-full">
										<Button
											type="submit"
											className="bg-primary hover:bg-primary/90 text-white cursor-pointer px-8 rounded-sm w-full"
											onClick={() => setIsWithdrawModal(true)}
										>
											Withdraw
										</Button>
									</div>
									<p className="text-xs absolute w-60 top-26">
										Minimum withdrawal is 1000 coins as cash and 100 coins as airtime
									</p>
								</div>
							</div>
						</div>

						<div className="mt-10">
							<div className="w-full px-1">
								<CardHeader className="flex flex-row items-center justify-between p-0 mb-4">
									<CardTitle className="text-xl flex items-center gap-4">
										Available Survey
										<p className="text-gray-600 text-base flex items-center gap-2">
											Streak: {loggedInUser?.progress}{" "}
											<CheckCircle className="h-4 w-4 text-primary" />
										</p>
									</CardTitle>

									<div className="flex items-center space-x-2">
										<div className="relative rounded-sm w-[300px] bg-foreground/6">
											<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
											<Input placeholder="Search" className="pl-9" />
										</div>
										<CustomDropdown
											options={surveyTypes}
											placeholder="All Surveys"
											selectTriggerClasses="w-[300px] bg-foreground/6"
										/>
									</div>
								</CardHeader>
							</div>
							<div className="">
								<Table>
									<TableBody className="flex flex-col gap-y-5 bg-background ">
										{surveys ? (
											surveys?.map((survey, index) => (
												<TableRow
													className="bg-card rounded-lg w-full p-4 flex items-center justify-start gap-5 relative cursor-pointer"
													key={index}
													// onClick={() => {
													// 	setSurveyId(survey.id);
													// 	setIsSurveyResultModal(true);
													// }}
												>
													<TableCell className="font-medium min-w-[400px]">
														<div className="flex flex-col items-start gap-2 font-bold">
															<span className="flex items-center justify-between w-full">
																<h6 className="text-lg">
																	{survey.survey_name}
																</h6>
															</span>
															<span className="font-normal text-xs flex items-center gap-3">
																<p className="font-bold">
																	By Deefrent Media
																</p>
																|
																<p className="">
																	Created on{" "}
																	{survey.created &&
																		new Date(survey.created)
																			.toISOString()
																			.split("T")[0]}{" "}
																</p>
															</span>
														</div>
													</TableCell>
													<div className="px-3 py-8 border-r border-foreground/40"></div>
													<TableCell className="w-full flex items-center justify-end py-6">
														<div className="flex items-center gap-2 justify-end ">
															<span className="font-normal">
																{survey.total_responds ?? 0}/
																{survey.needed_respondsn ?? 10}
															</span>
															<div className="h-3 w-40 bg-gray-200 rounded-full">
																<div
																	className={`h-full rounded-full ${getProgressBarColor(
																		survey.total_responds as number,
																		survey.needed_responds as number
																	)}`}
																	style={{
																		width: `${
																			(parseInt(
																				survey.total_responds
																			) /
																				survey.needed_responds) *
																			100
																		}%`,
																	}}
																/>
															</div>
														</div>
													</TableCell>
													<div className="px-3 py-8 border-r border-foreground/40"></div>
													<TableCell className="w-full flex flex-col items-center justify-center">
														<p className="text-xl font-bold">
															{survey.num_questions}
														</p>
														<p className='font-normal"'>Questions</p>
													</TableCell>
													<div className="px-3 py-8 border-r border-foreground/40"></div>
													<TableCell className="w-full flex flex-col items-center justify-center">
														<p className=" text-xl font-bold">
															{survey.avg_time}
														</p>
														<p className='font-normal"'>Average time spent</p>
													</TableCell>
													<TableCell className="absolute -top-2 right-3">
														{getStatusBadge(survey.status)}
													</TableCell>
													<TableCell className="flex items-center justify-end">
														<button
															onClick={() => {
																router.push(
																	`/take-survey/${survey.id}`
																);
															}}
															className={`px-4 py-2 rounded-lg font-bold transition text-primary flex items-center gap-1 cursor-pointer `}
															type="button"
														>
															Take Survey
														</button>
													</TableCell>
												</TableRow>
											))
										) : (
											<div className="flex items-center w-full justify-center mt-[10%]">
												<NoActiveSurveySVG />
											</div>
										)}
									</TableBody>

									<div className="w-full flex items-center justify-center mt-5">
										<CustomPagination
											rowCount={100}
											paginationData={paginationData}
											setPaginationData={setPaginationData}
											// optional: onPageChange={() => console.log("Page changed")}
										/>
									</div>
								</Table>
							</div>
						</div>
					</div>
				</div>
			)}

			<SurveyResultModal
				surveyId={surveyId}
				isOpen={isSurveyResultModal}
				onClose={() => setIsSurveyResultModal(false)}
			/>
			<WithdrawalModal isOpen={isWithdrawModal} onClose={() => setIsWithdrawModal(false)} />
			<AirtimeTopUpModal isOpen={isTopUpModal} onClose={() => setIsTopUpModal(false)} />
		</>
	);
}
