// import { z } from "zod";
// import { Hono } from "hono";
// import { and, eq, inArray } from "drizzle-orm";
// import { createId } from "@paralleldrive/cuid2";
// import { zValidator } from "@hono/zod-validator";
// import { clerkMiddleware, getAuth } from "@hono/clerk-auth";

// import { db } from "@/db/drizzle";
// import { accounts, insertAccountSchema } from "@/db/schema";

// const app = new Hono().delete(
//   "/:id",
//   clerkMiddleware(),
//   zValidator(
//     "param",
//     z.object({
//       id: z.string().optional(),
//     })
//   ),
//   async (c) => {
//     const auth = getAuth(c);
//     const { id } = c.req.valid("param");

//     if (!id) {
//       return c.json({ error: "Missing id" }, 400);
//     }

//     if (!auth?.userId) {
//       return c.json({ error: "Unauthorized" }, 401);
//     }

//     console.log("Delete Page API is working");

//     // const [data] = await db
//     //   .delete(accounts)
//     //   .where(and(eq(accounts.userId, auth.userId), eq(accounts.id, id)))
//     //   .returning({
//     //     id: accounts.id,
//     //   });

//     // if (!data) {
//     //   return c.json({ error: "Not found" }, 404);
//     // }

//     // return c.json({ data });

//     return c.json({ data: "Delete Page API is working" });
//   }
// );

// export default app;
