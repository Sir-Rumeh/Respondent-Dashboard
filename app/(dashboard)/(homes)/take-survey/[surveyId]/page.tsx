/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import type { Metadata } from "next";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronDownIcon } from "lucide-react";
import ArrowBackIcon from "@/public/assets/svgs/ArrowBackIcon";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import * as SelectPrimitive from "@radix-ui/react-select";
import { viewSurveyDetails } from "@/config/survey-actions";
import { useUser } from "@/contexts/UserContext";

// export const metadata: Metadata = {
// 	title: "Take Survey - SurveyPlus",
// 	description: "Create and design a new survey for your respondents.",
// };

interface SectionInterface {
	id: number;
	title: string;
}

interface Question {
	id: number;
	questionText: string;
	answerText: string;
	question_type: "single_input" | "radio_group" | "checkbox" | "dropdown";
	options?: string[];
	sectionId: number;
}

interface QuestionIdMap {
	[localId: number]: number;
}

const TakeSurveyPage = () => {
	const { loggedInUser } = useUser();
	const { surveyId } = useParams<{ surveyId: string }>();
	const [isCheckoutModal, setIsCheckoutModal] = useState<boolean>(false);
	const router = useRouter();
	const searchParams = useSearchParams();
	const [surveyTitle, setSurveyTitle] = useState();
	const [isLoading, setIsLoading] = useState<boolean>(false);
	const [isPreview, setIsPreview] = useState<boolean>(false);
	const [surveyDetails, setSurveyDetails] = useState<any>();
	const [category, setCategory] = useState<string>("");
	const [numberOfQuestions, setNumberOfQuestions] = useState<number>(0);
	const [questionDbIdMap, setQuestionDbIdMap] = useState<QuestionIdMap>({});
	const [sections, setSections] = useState<SectionInterface[]>([{ id: 1, title: "Section 1" }]);
	const [questions, setQuestions] = useState<Question[]>([]);
	const [answerList, setAnswerList] = useState<any[]>([]);

	// Map backend question types to local question_type values
	const mapQuestionType = (type: string) => {
		switch (type) {
			case "single_line_text":
				return "single_input" as Question["question_type"];
			case "radio_group":
				return "radio_group" as Question["question_type"];
			case "checkbox":
				return "checkbox" as Question["question_type"];
			case "dropdown":
				return "dropdown" as Question["question_type"];
			default:
				return "single_input" as Question["question_type"];
		}
	};

	const handleQuestionChange = (id: number, field: keyof Question, value: any) => {
		setQuestions(
			questions.map((question) => {
				if (question.id === id) {
					if (field === "question_type") {
						// Reset options when switching question types
						if (value === "radio_group" || value === "checkbox" || value === "dropdown") {
							return {
								...question,
								[field]: value,
								options: ["Option 1", "Option 2", "Option 3", "Option 4"],
							};
						} else {
							return { ...question, [field]: value, options: undefined };
						}
					}
					return { ...question, [field]: value };
				}
				return question;
			})
		);
	};

	useEffect(() => {
		if (!surveyId) return router.push("/dashboard");

		const fetchSurveyDetails = async () => {
			setIsLoading(true);
			try {
				const res = surveyId && (await viewSurveyDetails(surveyId));
				setSurveyTitle(res.survey_name);
				setSurveyDetails(res);
				// Map backend questionnaire to local Question interface
				if (res?.questionnaire && Array.isArray(res.questionnaire)) {
					const mapped = res.questionnaire.map((q: any, idx: number) => ({
						id: q.question_id ?? idx + 1,
						questionText: q.question ?? "",
						answerText: "",
						question_type: mapQuestionType(q.question_type),
						options: q.options && q.options.length ? q.options : undefined,
						sectionId: q.section_id ?? 1,
					}));
					setQuestions(mapped);
				}
			} catch (err) {
				setIsLoading(false);
				console.error("Error fetching surveys:", err);
			} finally {
				setIsLoading(false);
			}
		};
		fetchSurveyDetails();
	}, [surveyId]);

	useEffect(() => {
		setNumberOfQuestions(questions.length);
	}, [questions]);

	const handleSubmitResponse = (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();

		// Map questions to the backend payload shape
		const mappedAnswers = questions.map((q) => {
			let answer: { category: string; answer: string }[] = [];
			if (q.question_type === "checkbox") {
				// support comma-separated or array-stored checkbox answers
				let joined = "";
				if (Array.isArray(q.answerText)) {
					joined = q.answerText
						.map((a) => String(a).trim())
						.filter(Boolean)
						.join(", ");
				} else if (typeof q.answerText === "string" && q.answerText.includes(",")) {
					joined = q.answerText
						.split(",")
						.map((a) => a.trim())
						.filter(Boolean)
						.join(", ");
				} else {
					joined = String(q.answerText || "");
				}

				answer = [{ category: "questionnaire", answer: joined }];
			} else {
				answer = [{ category: "questionnaire", answer: String(q.answerText || "") }];
			}

			return {
				question_id: q.id,
				answer: answer,
				question_type: q.question_type,
			};
		});
		// const submitResponseFormData = new FormData();
		// 		  submitResponseFormData.set("survey_id", surveyId);
		//     submitResponseFormData.set("data", JSON.stringify(mappedAnswers));
		//     submitResponseFormData.set("user_id", loggedInUser?.id.toString() || "");

		setAnswerList((prev) => [...prev, ...mappedAnswers]);
		console.log("Submitting responses (mapped):", mappedAnswers);
	};

	return (
		<>
			<div className="flex flex-col min-h-screen px-6 xl:px-8 bg-gray-100 dark:bg-gray-900">
				{/* Top Buttons Section */}
				<div className="flex justify-between items-center mb-6">
					<Button
						onClick={() => router.push("/dashboard")}
						variant="ghost"
						className="flex items-center gap-2 text-black text-xl hover:bg-primary/5 dark:text-primary dark:hover:bg-primary/5"
					>
						<ArrowBackIcon /> Back
					</Button>
				</div>

				{/* Title and Question Mode Section */}
				<div className="w-full flex justify-between items-center bg-primary text-white py-5 px-8 rounded-tl-lg rounded-tr-lg shadow-sm ">
					<h1 className="text-2xl font-semibold text-white">{surveyTitle}</h1>
				</div>

				{/* Questions Section */}
				<div className={`flex-1 overflow-auto w-full`}>
					<form noValidate onSubmit={handleSubmitResponse}>
						<Card className="py-6 px-8 rounded-bl-lg wounded-br-lg rounded-tl-none rounded-tr-none shadow-md bg-white w-full">
							{/* Intro Section */}
							<CardContent className="p-1 mb-6">
								<div className="w-full">{surveyDetails?.intro || ""}</div>
							</CardContent>
							{/* Questions In Sections*/}
							<CardContent className="p-0">
								{questions.map((question) => {
									// Filter questions for this section
									return (
										<div key={question.id} className="mb-10 border-b pb-6 last:border-0">
											<div key={question.id} className="mb-6 last:mb-0">
												<p className=" text-black text-lg mb-2 font-bold">
													{questions.findIndex((q) => q.id === question.id) + 1}{" "}
													of {questions.length} Questions
												</p>
												<div className="border border-gray-400 p-6 xl:p-8 rounded-lg">
													<div className="w-full mt-5">
														<Label
															htmlFor={`question-${question.id}`}
															className="mb-2 font-semibold text-gray-700"
														>
															Question
														</Label>
														<Input
															type="text"
															id={`question-${question.id}`}
															placeholder="Enter question here"
															value={question.questionText}
															disabled
															className="border border-gray-400 h-12 !shadow-none !ring-0"
														/>
													</div>
													{/* Survey Answer Section */}
													<div className="w-full mt-5">
														<Label
															htmlFor={`answer-${question.id}`}
															className="sr-only"
														>
															Answer
														</Label>
														{question.question_type === "single_input" && (
															<textarea
																id={`answer-${question.id}`}
																placeholder="Enter answer here"
																value={question.answerText}
																onChange={(e) =>
																	handleQuestionChange(
																		question.id,
																		"answerText",
																		e.target.value
																	)
																}
																className="border border-gray-400 h-12 !shadow-none !ring-0 min-h-[150px] w-full rounded-sm px-4 py-3 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
															/>
														)}
														{(question.question_type === "radio_group" ||
															question.question_type === "checkbox" ||
															question.question_type === "dropdown") && (
															<>
																<div className="space-y-4">
																	{question.options?.map(
																		(option, optionIndex) => (
																			<div
																				key={optionIndex}
																				className="flex items-center gap-2 relative focus:border-primary border-b"
																			>
																				{question.question_type ===
																					"radio_group" && (
																					<input
																						type="radio"
																						name={`radio-${question.id}`}
																						className="h-4 w-4 text-primary focus:ring-primary border-gray-300 accent-primary cursor-pointer"
																						onChange={(
																							e
																						) =>
																							handleQuestionChange(
																								question.id,
																								"answerText",
																								option
																							)
																						}
																					/>
																				)}
																				{question.question_type ===
																					"checkbox" && (
																					<input
																						type="checkbox"
																						className="h-4 w-4 text-primary focus:ring-primary rounded border-gray-300 accent-primary cursor-pointer"
																						onChange={(
																							e
																						) =>
																							handleQuestionChange(
																								question.id,
																								"answerText",
																								option
																							)
																						}
																					/>
																				)}
																				{question.question_type ===
																					"dropdown" && (
																					<SelectPrimitive.Icon
																						asChild
																						onChange={(
																							e
																						) =>
																							handleQuestionChange(
																								question.id,
																								"answerText",
																								option
																							)
																						}
																					>
																						<ChevronDownIcon className="size-4 text-primary" />
																					</SelectPrimitive.Icon>
																				)}
																				<Input
																					value={option}
																					disabled
																					className="flex-1 border-gray-300 border-0 border-t-0 border-l-0 border-r-0 rounded-none focus:ring-0 disabled:opacity-100"
																				/>
																			</div>
																		)
																	)}
																</div>
															</>
														)}
													</div>
												</div>
											</div>
										</div>
									);
								})}
							</CardContent>

							{/* Bottom Buttons Section */}

							<div className="flex justify-center items-center gap-4">
								<Button
									type="submit"
									onClick={() => {}}
									className="flex items-center p-5 gap-2 bg-primary hover:bg-primary/90 text-white text-md"
								>
									Submit Response
								</Button>
							</div>
						</Card>
					</form>
				</div>
			</div>
		</>
	);
};

export default TakeSurveyPage;
