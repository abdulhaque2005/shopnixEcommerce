"use server"
import DataTypes from "@/types/demoProduct";
import { z } from "zod";

const productSchema = z.object({
    name: z.string(),
    price: z.coerce.number(),
});


type productReturnType = {
    success: boolean,
    message: string,
    errors: Record<string, string[] | undefined>
}

export async function productsDemo(formData: FormData): Promise<productReturnType> {

    const productData: DataTypes[] = []

    const res = productSchema.safeParse({
        name: formData.get("name"),
        price: formData.get("price")

    })
    if (!res.success) {
        return {
            success: false,
            message: "Validation faield!",
            errors: z.flattenError(res.error).fieldErrors
        };
    }

    return {
        success: true,
        message: "Product is updated!",
        errors: {}
    };

}



export default productsDemo