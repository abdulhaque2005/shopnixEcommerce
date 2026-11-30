import React from 'react'
import productsDemo from '../update/page'
export default function page() {
    return (
        <div>

            <p>Update Page!</p>
            <form action={productsDemo}>

            <label htmlFor="">Name:</label>
            <input type="text" placeholder='Enter the placeholder...' name='email' />
            <label htmlFor="">Price</label>
            <input type="number" placeholder='Enter the number' name='price' />
            <button type='submit'>Update</button>

            </form>
        </div>
    )
}
