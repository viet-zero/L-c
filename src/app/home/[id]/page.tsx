import HomeVisit from "./home-visit";
type Context={params:Promise<{id:string}>};
export default async function PersonalSpacePage({params}:Context){const {id}=await params;return <HomeVisit publicId={id}/>;}
