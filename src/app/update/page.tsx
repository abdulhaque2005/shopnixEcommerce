export default function UpdatePage() {
    async function handleUpdate() {
        "use server";
    }

    return (
        <div>
            <p>Update Page!</p>
            <form action={handleUpdate}>
                <label htmlFor="email">Name:</label>
                <input id="email" type="text" placeholder="Enter the placeholder..." name="email" />
                <label htmlFor="price">Price</label>
                <input id="price" type="number" placeholder="Enter the number" name="price" />
                <button type="submit">Update</button>
            </form>
        </div>
    )
}
