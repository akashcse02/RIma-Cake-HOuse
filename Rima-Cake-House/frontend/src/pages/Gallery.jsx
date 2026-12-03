import { useEffect, useState } from "react";
import { ImagePlus, Heart } from "lucide-react";
import api from "../api";
const fallback=["https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=700&q=80"];
export default function Gallery(){
 const [photos,setPhotos]=useState([]);
 const [name,setName]=useState("");
 const [file,setFile]=useState(null);
 const [preview,setPreview]=useState("");
 const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);
 useEffect(()=>{api.get("/gallery").then(({data})=>setPhotos(data.photos||[])).catch(()=>{});},[]);
 const choose=e=>{const f=e.target.files?.[0];if(!f)return;if(!f.type.startsWith("image/")){setMessage("Please choose an image file.");return;}if(f.size>1_200_000){setMessage("Please choose an image under 1.2 MB.");return;}setFile(f);const r=new FileReader();r.onload=()=>setPreview(r.result);r.readAsDataURL(f);};
 const submit=async e=>{e.preventDefault();if(!preview)return;setBusy(true);setMessage("");try{await api.post("/gallery",{name,imageData:preview});setMessage("Thank you! Your photo was submitted for review.");setName("");setFile(null);setPreview("");}catch(err){setMessage(err.response?.data?.message||"Could not submit your photo.");}finally{setBusy(false);}};
 return <main className="page-shell feature-page gallery-page"><div className="page-intro compact"><span className="eyebrow"><Heart size={14}/> Real cakes, real celebrations</span><h1>Made to be<br/><em>shared.</em></h1><p>See how Rima Cake House becomes part of your happy moments. Share your celebration photo with us.</p></div><div className="customer-gallery">{(photos.length?photos.map(p=>p.imageData):fallback).map((src,i)=><div className="gallery-tile" key={photos[i]?._id||src}><img src={src} alt="Customer cake celebration"/><span>Rima Cake moments ✦</span></div>)}</div><form className="feature-card gallery-upload" onSubmit={submit}><div><ImagePlus size={25}/><h2>Share your cake moment</h2><p>Upload a photo (max 1.2 MB). We review submissions before they appear publicly.</p></div><label className="field-label">Your first name<input value={name} onChange={e=>setName(e.target.value)} required placeholder="Your name"/></label><label className="upload-drop">{preview?<img src={preview} alt="Photo preview"/>:<><ImagePlus/><span>Choose a photo</span></>}<input type="file" accept="image/*" onChange={choose}/></label>{message&&<p className="success-note">{message}</p>}<button className="btn btn-dark" disabled={busy||!preview}>{busy?"Submitting...":"Submit photo for review"}</button></form></main>;
}
