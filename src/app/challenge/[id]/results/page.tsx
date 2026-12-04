import type { Metadata } from "next";
import Studio from "@/components/owner-studio";
export const metadata: Metadata = {title:"استوديو النتائج",description:"مساحة خاصة لصاحب التحدّي لمراجعة الإجابات وتجهيز بطاقة ترتيب الشلّة.",robots:{index:false,follow:false},alternates:{canonical:null},openGraph:null,twitter:null};
export default async function Page({params}:{params:Promise<{id:string}>}) { return <Studio id={(await params).id}/>; }
