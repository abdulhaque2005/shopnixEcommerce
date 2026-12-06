import { z } from "zod";

const postalResponseSchema = z.array(
  z.object({
    Status: z.string(),
    PostOffice: z
      .array(
        z.object({
          Name: z.string().optional(),
          District: z.string().optional(),
          State: z.string().optional(),
          DeliveryStatus: z.string().optional(),
        }).passthrough(),
      )
      .nullable()
      .optional(),
  }).passthrough(),
);

export async function GET(request: Request) {
  const code = new URL(request.url).searchParams.get("code") ?? "";
  if (!/^\d{6}$/.test(code)) {
    return Response.json(
      { message: "Enter a valid six-digit Indian PIN code." },
      { status: 400 },
    );
  }

  try {
    const response = await fetch(
      `https://api.postalpincode.in/pincode/${code}`,
      { next: { revalidate: 86400 } },
    );
    if (!response.ok) {
      return Response.json(
        { message: "The postal lookup service is temporarily unavailable." },
        { status: 502 },
      );
    }

    const parsed = postalResponseSchema.safeParse(await response.json());
    if (!parsed.success) {
      console.error("Postal PIN lookup returned an unexpected response:", parsed.error);
      return Response.json(
        { message: "We could not read the postal lookup result." },
        { status: 502 },
      );
    }

    const result = parsed.data[0];
    const offices = (result?.PostOffice ?? []).flatMap((office) => {
      const name = office.Name?.trim();
      const city = office.District?.trim();
      const state = office.State?.trim();
      return name && city && state
        ? [{ name, city, state, deliveryStatus: office.DeliveryStatus }]
        : [];
    });

    if (result?.Status !== "Success" || offices.length === 0) {
      return Response.json(
        { message: "No delivery area was found for this PIN code." },
        { status: 404 },
      );
    }

    const preferredOffice =
      offices.find((office) => office.deliveryStatus === "Delivery") ?? offices[0];

    return Response.json({
      city: preferredOffice.city,
      state: preferredOffice.state,
      locality: preferredOffice.name,
      postOffices: [...new Set(offices.map((office) => office.name))],
    });
  } catch (error) {
    console.error("Could not look up the Indian PIN code:", error);
    return Response.json(
      { message: "Postal lookup failed. You can enter your address manually." },
      { status: 502 },
    );
  }
}
