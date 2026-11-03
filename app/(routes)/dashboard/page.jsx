// import React from 'react'
// import { UserButton } from '@clerk/nextjs'

// function Dashboard() {
//   return (
//     <div>
//         Dashboard
//     </div>
//   )
// }

// export default Dashboard


////////////////////////////////////////////////////// this exchange layout.page.jsx    

import React from 'react'
import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { Budgets } from '@/utils/schema'
import { db } from '@/utils/dbconfig'
import { eq } from 'drizzle-orm'

async function Dashboard() {

  const user = await currentUser();

  const email = user?.emailAddresses?.[0]?.emailAddress

  if (email) {

    const result = await db
      .select()
      .from(Budgets)
      .where(eq(Budgets.createdBy, email))

    console.log(result);

    if (result?.length === 0) {
      redirect('/dashboard/budgets')
    }
  }

  return (
    <div>
      Dashboard
    </div>
  )
}

export default Dashboard