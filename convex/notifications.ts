import {v} from "convex/values";
import {mutation,query} from "./_generated/server";

export const getUserNotifications=query({
    args:{userId:v.id("users")},
    handler:async(ctx,args)=>{
        const notifications=await ctx.db.query("notifications")
        .withIndex("by_user",q=>q.eq("userId",args.userId))
        .order("desc")
        .collect();
        return notifications;
    }
});
export const getUnreadCount = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const unread = await ctx.db
      .query("notifications")
      .withIndex("by_user_read", q =>
        q.eq("userId", args.userId).eq("read", false)
      )
      .collect();

    return unread.length;
  },
});
export const markAsRead=mutation({
    args:{notificationId:v.id("notifications")},
    handler:async(ctx,args)=>{
        const notification=await ctx.db.get(args.notificationId);
        if(!notification){
            throw new Error("Notification not found");
        }
        await ctx.db.patch(args.notificationId,{
            read:true,
        });
    }
});
export const markAllAsRead=mutation({
    args:{userId:v.id("users")},
    handler:async(ctx,args)=>{
        const unreadNotifications=await ctx.db.query("notifications")
        .withIndex("by_user_read",q=>q.eq("userId",args.userId).eq("read",false))
        .collect();
        for(const notification of unreadNotifications){
            await ctx.db.patch(notification._id,{
                read:true,
            });
        }
    }
});