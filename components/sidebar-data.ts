import { House, UsersRound, Bell, History } from "lucide-react";

export const data = {
	navMain: [
		{
			title: "Dashboard",
			url: "/dashboard",
			icon: House,
			isActive: true,
		},
		{
			title: "Profile",
			url: "/profile",
			icon: UsersRound,
			isActive: true,
		},
		{
			title: "History",
			url: "/history",
			icon: History,
			isActive: true,
		},
		{
			title: "Notifications",
			url: "/notifications",
			icon: Bell,
			isActive: true,
		},
	],
};
