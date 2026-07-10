import { toast } from "sonner";
// services/subscriptionService.ts
export async function cancelSubscription(id: string): Promise<Response> {
  const response = await fetch(
    `https://api.lemonsqueezy.com/v1/subscriptions/${id}`,
    {
      method: "DELETE",
      headers: {
        Accept: "application/vnd.api+json",
        "Content-Type": "application/vnd.api+json",
        Authorization: `Bearer ${process.env.NEXT_PUBLIC_LEMONSQUEEZY_API_KEY}`,
      },
    }
  );

  if (!response.ok) {
    toast.success("Subscription Cancelled Failed");
    const errorData = await response.json();
    throw new Error(
      errorData.errors?.[0]?.detail || "Failed to cancel subscription"
    );
  } else {
    toast.success("Subscription Cancelled Successfully");
    return response;
  }
}

export async function resumeSubscription(id: string): Promise<void> {
  const response = await fetch(
    `https://app.lemonsqueezy.com/api/stores/148325/subscriptions/${id}/resume`,
    {
      method: "POST",
      headers: {
        Accept: "application/vnd.api+json",
        "Content-Type": "application/vnd.api+json",
        Authorization: `Bearer ${process.env.NEXT_PUBLIC_LEMONSQUEEZY_API_KEY}`,
      },
    }
  );

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(
      errorData.errors?.[0]?.detail || "Failed to resume subscription"
    );
  }
}
