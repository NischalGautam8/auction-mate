"use client";

import { Bell } from "lucide-react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";

interface NotificationDropdownProps {
  userId: Id<"users">;
}

export function NotificationDropdown({ userId }: NotificationDropdownProps) {
  const notifications = useQuery(api.notifications.getUserNotifications, { userId });
  const unreadCount = useQuery(api.notifications.getUnreadCount, { userId });
  const markAllAsRead = useMutation(api.notifications.markAllAsRead);
  const markAsRead = useMutation(api.notifications.markAsRead);

  const handleOpenChange = (open: boolean) => {
    if (open && unreadCount && unreadCount > 0) {
      markAllAsRead({ userId });
    }
  };

  return (
    <DropdownMenu onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount !== undefined && unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-medium text-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="flex items-center justify-between px-4 py-2 border-b">
          <h3 className="font-semibold text-sm">Notifications</h3>
          {unreadCount !== undefined && unreadCount > 0 && (
            <button
              onClick={() => markAllAsRead({ userId })}
              className="text-xs text-blue-600 hover:underline"
            >
              Mark all as read
            </button>
          )}
        </div>
        <ScrollArea className="h-[300px]">
          {notifications === undefined ? (
            <div className="p-4 text-center text-sm text-gray-500">Loading...</div>
          ) : notifications.length === 0 ? (
            <div className="p-4 text-center text-sm text-gray-500">
              No notifications yet
            </div>
          ) : (
            notifications.map((notification) => (
              <DropdownMenuItem
                key={notification._id}
                className={`flex flex-col items-start p-4 cursor-pointer focus:bg-gray-50 ${
                  !notification.read ? "bg-blue-50/50" : ""
                }`}
                asChild
              >
                <Link
                  href={`/auctions/${notification.auctionId}`}
                  onClick={() => markAsRead({ notificationId: notification._id })}
                >
                  <div className="flex justify-between w-full mb-1">
                    <span className="font-medium text-sm">{notification.title}</span>
                    <span className="text-[10px] text-gray-500">
                      {formatDistanceToNow(notification.createdAt, { addSuffix: true })}
                    </span>
                  </div>
                  {/* <p className="text-xs text-gray-600 line-clamp-2">
                    {notification.message}
                  </p> */}
                  {notification.outbidAmount && `Your bid of $${notification.outbidAmount} in '${notification.auctionTitle}' was outbid. New winning bid is $${notification.newBidAmount}.`}
                </Link> 
              </DropdownMenuItem>
            ))
          )}
        </ScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
