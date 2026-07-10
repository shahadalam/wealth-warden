"use client";

import {
  Edit,
  MoreHorizontal,
  Trash,
  CheckCircle,
  PauseCircle,
} from "lucide-react";
import { useConfirm } from "@/hooks/use-confirm";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useEffect, useState } from "react";
import { useGetSubscription } from "@/features/subscriptions/api/use-get-subscription";

type Props = {
  id: string;
  paymentMethodLink: string; // Add the link for updating the payment method
  onCancelSubscription: (id: string) => Promise<void>; // Add the cancel subscription handler
  onResumeSubscription: (id: string) => Promise<void>;
};

export const Actions = ({
  id,
  paymentMethodLink,
  onCancelSubscription,
  onResumeSubscription,
}: Props) => {
  const [ConfirmDialog, confirm] = useConfirm(
    "Are you sure?",
    "You are about to perform an action on your subscription."
  );

  // Use the hook directly
  const { data: subscription, isLoading: isLoadingSubscription } =
    useGetSubscription();

  const handleCancelSubscription = async () => {
    const ok = await confirm();

    if (ok) {
      try {
        await onCancelSubscription(id);
        console.log("Subscription canceled successfully");
      } catch (error) {
        console.error("Failed to cancel subscription:", error);
      }
    }
  };

  const handleResumeSubscription = async () => {
    const ok = await confirm();

    if (ok) {
      try {
        await onResumeSubscription(id);
        console.log("Subscription resumed successfully");
      } catch (error) {
        console.error("Failed to resume subscription:", error);
      }
    }
  };

  const handleUpdatePaymentMethod = () => {
    window.open(paymentMethodLink, "_blank");
  };

  if (isLoadingSubscription) {
    return <div>Loading...</div>; // You can replace this with a skeleton loader
  }

  return (
    <>
      <ConfirmDialog />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="size-8 p-0">
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={handleUpdatePaymentMethod}>
            <Edit className="size-4 mr-2 text-blue-500" />
            Update Payment Method
          </DropdownMenuItem>
          {subscription?.status === "active" && (
            <DropdownMenuItem onClick={handleCancelSubscription}>
              <PauseCircle className="size-4 mr-2 text-red-500" />
              Cancel Subscription
            </DropdownMenuItem>
          )}
          {subscription?.status === "cancelled" && (
            <DropdownMenuItem onClick={handleResumeSubscription}>
              <CheckCircle className="size-4 mr-2 text-green-500" />
              Resume Subscription
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
