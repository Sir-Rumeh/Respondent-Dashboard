import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton"; // Ensure you have this component

export default function DashboardSkeleton() {
	return (
		<div className="bg-gray-100 min-h-screen px-6 xl:px-8">
			<div className="flex flex-col">
				{/* Header / User Info Skeleton */}
				<div className="w-full rounded-lg shadow-sm border border-primary/50 mt-6 bg-primary/6 px-8 py-4">
					<Skeleton className="h-6 w-48 mb-2 bg-gray-300/50" /> {/* Hi, Username */}
					<div className="flex justify-between items-center">
						<div className="flex flex-col gap-2">
							<Skeleton className="h-4 w-32 bg-gray-300/50" /> {/* Entity */}
							<Skeleton className="h-4 w-40 bg-gray-300/50" /> {/* Email */}
						</div>
						<Skeleton className="h-12 w-32 rounded-lg bg-gray-300/50" /> {/* Edit Button */}
					</div>
				</div>

				{/* Stats Cards Skeleton */}
				<div className="flex flex-wrap gap-6 mt-6">
					{/* Create Survey Card */}
					<Card className="rounded-3xl min-w-[220px] h-[100px] bg-gray-300/20 border-none shadow-none">
						<CardContent className="flex flex-col items-center justify-center h-full">
							<Skeleton className="h-8 w-8 rounded-full mb-2 bg-gray-300" />
							<Skeleton className="h-4 w-24 bg-gray-300" />
						</CardContent>
					</Card>

					{/* Status Count Card */}
					<Card className="bg-primary/6 rounded-lg shadow-sm border border-primary/50 py-5 px-3 flex flex-row justify-center items-center flex-grow max-w-2xl">
						{[1, 2, 3].map((i) => (
							<div
								key={i}
								className="flex flex-col items-center px-12 border-r border-gray-200 last:border-0"
							>
								<Skeleton className="h-8 w-12 mb-2 bg-gray-300/50" />
								<Skeleton className="h-4 w-16 bg-gray-300/50" />
							</div>
						))}
					</Card>

					{/* Stats Cards */}
					{[1, 2].map((i) => (
						<Card
							key={i}
							className="bg-primary/6 rounded-lg shadow-sm border border-primary/50 py-5 px-5 flex flex-col justify-center items-center flex-grow"
						>
							<Skeleton className="h-8 w-16 mb-2 bg-gray-300/50" />
							<Skeleton className="h-4 w-32 bg-gray-300/50" />
						</Card>
					))}
				</div>

				{/* Table Section Skeleton */}
				<div className="mt-10">
					<div className="w-full px-1 mb-4 flex justify-between items-center">
						<Skeleton className="h-8 w-24 bg-gray-300/50" /> {/* Title */}
						<div className="flex gap-2">
							<Skeleton className="h-10 w-[300px] bg-gray-300/50" /> {/* Search */}
							<Skeleton className="h-10 w-[300px] bg-gray-300/50" /> {/* Dropdown */}
						</div>
					</div>

					<div className="flex flex-col gap-5">
						{/* Render 5 skeleton rows */}
						{[1, 2, 3, 4, 5].map((item) => (
							<div
								key={item}
								className="bg-white rounded-lg w-full py-6 px-4 flex items-center justify-between gap-5 relative shadow-sm"
							>
								{/* Icon */}
								<Skeleton className="h-8 w-8 rounded-md bg-gray-200" />

								{/* Title & Dates */}
								<div className="flex flex-col gap-2 min-w-[300px]">
									<Skeleton className="h-6 w-3/4 bg-gray-200" />
									<Skeleton className="h-3 w-1/2 bg-gray-200" />
								</div>

								<div className="h-12 border-r border-gray-100"></div>

								{/* Progress Bar */}
								<div className="flex flex-col gap-2 items-end w-[200px]">
									<Skeleton className="h-3 w-12 bg-gray-200" />
									<Skeleton className="h-3 w-full rounded-full bg-gray-200" />
								</div>

								<div className="h-12 border-r border-gray-100"></div>

								{/* Questions Count */}
								<div className="flex flex-col items-center">
									<Skeleton className="h-6 w-8 mb-1 bg-gray-200" />
									<Skeleton className="h-3 w-16 bg-gray-200" />
								</div>

								<div className="h-12 border-r border-gray-100"></div>

								{/* Time */}
								<div className="flex flex-col items-center">
									<Skeleton className="h-6 w-12 mb-1 bg-gray-200" />
									<Skeleton className="h-3 w-24 bg-gray-200" />
								</div>

								{/* Badge */}
								<Skeleton className="absolute -top-2 right-3 h-5 w-16 bg-gray-200" />
							</div>
						))}
					</div>
				</div>
			</div>
		</div>
	);
}
