"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useGetSubscription } from "@/features/subscriptions/api/use-get-subscription";
import ManageSubscription_Header from "./manage_subscription";
import { DataTable } from "@/components/data-table";
import { columns } from "./columns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const ManageSubscription = () => {
  const { data: subscription, isLoading } = useGetSubscription();

  return (
    <div className="max-w-screen-2xl mx-auto w-full pb-10 -mt-24">
      {/* <ManageSubscription_Header /> */}
      <Card className="border-none drop-shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl line-clamp-1">
            Manage Your Subscription
          </CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            filterKey="status"
            columns={columns}
            data={subscription ? [subscription] : []} // Ensure it's always an array
            onDelete={(row) => {
              const ids = row.map((r) => r.original.id);

              console.log({ ids: ids });
              // deleteCategories.mutate({ ids });
            }}
            //disabled={isDisabled}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default ManageSubscription;
