// "use client"
// import React, { useEffect } from 'react'
// import Sidenav from './_components/Sidenav'
// import DashboardHeader from './_components/DashboardHeader'
// import { db } from '@/utils/dbconfig'
// import { Budgets } from '@/utils/schema'
// import { eq } from 'drizzle-orm'
// import { useUser } from '@clerk/nextjs'

//  function DashboardLayout({children}) 
//  {

//     const {user}=useUser();
       
//     useEffect(()=>{
//       user&&checkUserBudgets();
//     }, [user])
//   const checkUserBudgets=async()=>{
//          const result = await db.select()
//          .from(Budgets) 
//          .where(eq(Budgets.createdBy,user?.primaryEmailAddress?.emailAddress))
       
         
//      console.log(result); 

//    }
  
//   return (
//     <div>
//       <div className='fixed md:w-64 hidden md:block '>
//         <Sidenav/>
//       </div>

//       <div className='md:ml-64 '>
//         <DashboardHeader/>

//         {children}

//       </div>

//     </div>
//   )
// }

// export default DashboardLayout


////////////////////////////////////////// anthor oneee
import React from 'react'
import Sidenav from './_components/Sidenav'
import DashboardHeader from './_components/DashboardHeader'

function DashboardLayout({children}) 
{
  return (
    <div>
      <div className='fixed md:w-64 hidden md:block '>
        <Sidenav/>
      </div>

      <div className='md:ml-64 '>
        <DashboardHeader/>

        {children}

      </div>

    </div>
  )
}

export default DashboardLayout