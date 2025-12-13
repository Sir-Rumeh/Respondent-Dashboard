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
import CustomDropdown from "../../components/custom-dropdown";
import { useRouter } from "next/navigation";
import { useUser } from "@/contexts/UserContext";
import { getLoggedInUser } from "@/config/auth-actions";
import { getUserSurveys } from "@/config/survey-actions";
import DashboardSkeleton from "../../components/dashboard-skeleton-loader";
import { useLoading } from "@/contexts/LoadingContext";
import AccountConnectedIcon from "@/public/assets/svgs/AccountConnectedIcon";
import ConnectAccountIcon from "@/public/assets/svgs/ConnectAccountIcon";
import CustomPagination, { PaginationData } from "../../components/custom-pagination";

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

export default function HistoryPage() {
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
		pageSize: 5, // or 10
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
			await navigator.clipboard.writeText("referralCode");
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
				<div className="bg-background min-h-screen px-6 py-2 xl:px-8 mt-2">
					<div className="flex flex-col">
						<div className="mt-10">
							<div className="w-full px-1">
								<CardHeader className="flex flex-row items-center justify-between p-0 mb-4">
									<CardTitle className="text-xl flex items-center gap-4 text-primary">
										Survey History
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
													onClick={() => {
														setSurveyId(survey.id);
														setIsSurveyResultModal(true);
													}}
												>
													<TableCell className="font-medium min-w-[50%]">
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
													<TableCell className="w-full flex flex-col items-end justify-center ">
														<div className="flex flex-col items-center justify-center">
															<p className="text-2xl font-bold">
																{survey.num_questions}
															</p>
															<p className='font-normal"'>
																Life points earned
															</p>
														</div>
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
		</>
	);
}
