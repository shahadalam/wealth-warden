"use client";

import { InferResponseType } from "hono";
import { format } from "date-fns";
import { ArrowUpDown } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";

import { client } from "@/lib/hono";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Actions } from "./actions";
import { toast } from "sonner";
import { useGetSubscription } from "@/features/subscriptions/api/use-get-subscription";
import {
  cancelSubscription,
  resumeSubscription,
} from "@/features/subscriptions/api/manage_subscription";
// import { useCancelSubscription } from "@/features/subscriptions/api/cancel-subscription";

// Define the type for the API response
export type ResponseType = InferResponseType<
  typeof client.api.subscriptions.current.$get,
  200
>["data"];

// Extend ResponseType to ensure proper access to nested properties
export interface SubscriptionData extends ResponseType {
  subscriptionId: string;
  status: string;
  externalDetails: {
    attributes: {
      user_name: string;
      product_name: string;
      renews_at: string; // ISO date string
      urls: {
        update_payment_method: string;
      };
    };
  };
}

export const columns: ColumnDef<SubscriptionData>[] = [
  {
    id: "select",
    // header: ({ table }) => (
    //   <Checkbox
    //     checked={
    //       table.getIsAllPageRowsSelected() ||
    //       (table.getIsSomePageRowsSelected() && "indeterminate")
    //     }
    //     onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
    //     aria-label="Select all"
    //   />
    // ),
    // cell: ({ row }) => (
    //   <Checkbox
    //     checked={row.getIsSelected()}
    //     onCheckedChange={(value) => row.toggleSelected(!!value)}
    //     aria-label="Select row"
    //   />
    // ),
    // enableSorting: false,
    // enableHiding: false,
  },
  {
    accessorKey: "subscriptionId",
    header: "Subscription ID",
    cell: ({ row }) => <span>{row.getValue<string>("subscriptionId")}</span>,
  },
  {
    accessorKey: "status",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Status
        {/* <ArrowUpDown className="ml-2 h-4 w-4" /> */}
      </Button>
    ),
    cell: ({ row }) => {
      const status = row.getValue<string>("status");
      const variant = status === "active" ? "primary" : "destructive";
      return (
        <Badge variant={variant} className="capitalize">
          {status}
        </Badge>
      );
    },
  },
  {
    accessorKey: "externalDetails.attributes.user_name",
    header: "Customer Name",
  },
  {
    accessorKey: "externalDetails.attributes.product_name",
    header: "Product",
  },
  {
    accessorKey: "externalDetails.attributes.renews_at",
    header: "Renewal Date",

    cell: ({ row }) => {
      const date = row.original.externalDetails.attributes
        .renews_at as unknown as Date;
      return <span>{format(date, "dd MMMM, yyyy")}</span>;
    },
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <Actions
        id={row.original.subscriptionId}
        paymentMethodLink={
          row.original.externalDetails.attributes.urls.update_payment_method
        }
        onCancelSubscription={async (id: string) => {
          try {
            await cancelSubscription(id);
          } catch (error) {
            // console.error("Error canceling subscription:", error.message);
          }
        }}
        onResumeSubscription={async (id: string): Promise<void> => {
          try {
            await resumeSubscription(id);
          } catch (error: any) {
            toast.error(`Error resuming subscription: ${error.message}`);
            //console.error("Error resuming subscription:", error.message);
          }
        }}
      />
    ),
  },
];
