import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface PaginationData {
	pageNumber: number;
	pageSize: number;
}

interface CustomPaginationProps {
	rowCount: number;
	paginationData: PaginationData;
	setPaginationData: React.Dispatch<React.SetStateAction<PaginationData>>;
	onPageChange?: () => void;
	className?: string;
}

export default function CustomPagination({
	rowCount,
	paginationData,
	setPaginationData,
	onPageChange,
	className = "",
}: CustomPaginationProps) {
	const [paginationCount, setPaginationCount] = useState(0);
	const [visiblePages, setVisiblePages] = useState<number[]>([]);

	// The number of page buttons to show in the center block (excluding first/last)
	const VISIBLE_BLOCK_SIZE = 5;

	useEffect(() => {
		// Calculate total pages
		const totalPages = Math.ceil(rowCount / paginationData.pageSize);
		setPaginationCount(totalPages);

		// Calculate which pages to show
		// We want to show a slice of pages based on the current page
		let startPage = 1;

		// If we have more pages than the block size, we might need to offset the start
		if (totalPages > VISIBLE_BLOCK_SIZE) {
			// Try to center the current page
			const halfBlock = Math.floor(VISIBLE_BLOCK_SIZE / 2);
			startPage = Math.max(1, paginationData.pageNumber - halfBlock);

			// Ensure we don't go past the end
			if (startPage + VISIBLE_BLOCK_SIZE - 1 > totalPages) {
				startPage = Math.max(1, totalPages - VISIBLE_BLOCK_SIZE + 1);
			}
		}

		const endPage = Math.min(totalPages, startPage + VISIBLE_BLOCK_SIZE - 1);

		const pages = [];
		for (let i = startPage; i <= endPage; i++) {
			pages.push(i);
		}
		setVisiblePages(pages);
	}, [rowCount, paginationData.pageSize, paginationData.pageNumber]);

	const handlePageClick = (page: number) => {
		if (page === paginationData.pageNumber) return;

		setPaginationData((prev) => ({
			...prev,
			pageNumber: page,
		}));
		onPageChange?.();
	};

	const handlePrevious = () => {
		if (paginationData.pageNumber > 1) {
			handlePageClick(paginationData.pageNumber - 1);
		}
	};

	const handleNext = () => {
		if (paginationData.pageNumber < paginationCount) {
			handlePageClick(paginationData.pageNumber + 1);
		}
	};

	// If there's no data or only 1 page, we can hide pagination or just show disabled controls
	if (rowCount === 0) return null;

	return (
		<div className={`flex items-center justify-center mt-6 gap-2 ${className}`}>
			{/* Previous Button */}
			<Button
				variant="outline"
				size="sm"
				onClick={handlePrevious}
				disabled={paginationData.pageNumber === 1}
				className="h-9 px-4 text-muted-foreground hover:text-foreground disabled:opacity-50"
			>
				<ChevronLeft className="w-4 h-4 mr-1" />
				Previous
			</Button>

			<div className="flex items-center gap-1">
				{/* First Page (if not visible in the main block) */}
				{visiblePages[0] > 1 && (
					<>
						<Button
							variant="outline"
							size="sm"
							className={`h-9 w-9 p-0 bg-transparent border-input hover:bg-muted/50 text-muted-foreground`}
							onClick={() => handlePageClick(1)}
						>
							1
						</Button>
						{visiblePages[0] > 2 && (
							<span className="flex items-center justify-center h-9 w-6 text-muted-foreground">
								...
							</span>
						)}
					</>
				)}

				{/* Visible Page Block */}
				{visiblePages.map((page) => (
					<Button
						key={page}
						variant={page === paginationData.pageNumber ? "default" : "outline"}
						size="sm"
						onClick={() => handlePageClick(page)}
						className={`h-9 w-9 p-0 border-input transition-colors
              ${
				page === paginationData.pageNumber
					? "bg-primary text-primary-foreground hover:bg-primary/90"
					: "bg-transparent text-muted-foreground hover:bg-muted/50 hover:text-foreground"
			}`}
					>
						{page}
					</Button>
				))}

				{/* Last Page (if not visible in the main block) */}
				{visiblePages[visiblePages.length - 1] < paginationCount && (
					<>
						{visiblePages[visiblePages.length - 1] < paginationCount - 1 && (
							<span className="flex items-center justify-center h-9 w-6 text-muted-foreground">
								...
							</span>
						)}
						<Button
							variant="outline"
							size="sm"
							className={`h-9 w-9 p-0 bg-transparent border-input hover:bg-muted/50 text-muted-foreground`}
							onClick={() => handlePageClick(paginationCount)}
						>
							{paginationCount}
						</Button>
					</>
				)}
			</div>

			{/* Next Button */}
			<Button
				variant="outline"
				size="sm"
				onClick={handleNext}
				disabled={paginationData.pageNumber === paginationCount}
				className="h-9 px-4 text-muted-foreground hover:text-foreground disabled:opacity-50"
			>
				Next
				<ChevronRight className="w-4 h-4 ml-1" />
			</Button>
		</div>
	);
}
