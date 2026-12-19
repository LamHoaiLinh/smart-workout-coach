import type { Entry } from "../core/park";
export function reserve(mode:string|undefined,d:number,keep=false){
 return mode==="light"?3:mode==="recomp"||keep||d===2?2:1
}
type Log={value:number,min:number,mode:string}
export function logs(e:Entry){
 return (e as Entry & {rir?:(Log|null)[]}).rir??[]
}
export function summary(e:Entry){
 return logs(e).some(Boolean)?" · RIR "+e.sets.map((_,i)=>{
 const l=logs(e)[i]
 return l?display(l.value)+" ("+l.min+"–"+(l.min+1)+")":"–"
 }).join(" / "):""
}
export function display(n:number){return n===5?"5+":String(n)}
export function tip(n:number,min:number,reps:number,hi:number){
 if(n<min)return "Hiệp sau, nghỉ đủ và giảm số lần hoặc giảm tải nếu cần."
 if(n>min+1)return reps<hi?"Còn dư sức. Có thể thêm 1 lần trong khoảng mục tiêu.":"Đã chạm mốc trên. Giữ kỹ thuật và xem xét tăng tải sau hai buổi đạt chuẩn."
 return "Đúng mức dự trữ. Giữ tải nếu kỹ thuật ổn."
}
export function Guide(){
 return <details className="coachRoad"><summary>Chọn mục tiêu và ước lượng RIR</summary>
 <p><b>Cải thiện thành phần cơ thể</b> phù hợp khi bạn muốn eo gọn hơn và cơ khỏe hơn. Giữ RIR 2–3 vào thứ 3, 5 và 7.</p>
 <p><b>Tăng cơ</b> ưu tiên kích thước cơ. Giữ RIR 1–2 thứ 3 và 5, RIR 2–3 thứ 7 để buổi toàn thân nhẹ hơn.</p>
 <p>So sánh vòng eo, sức tập và khả năng hồi phục mỗi tháng. Khi hài lòng với vòng eo, hồi phục tốt và muốn cơ đầy hơn, bạn có thể chuyển sang Tăng cơ. Chọn lại Cải thiện thành phần cơ thể khi muốn ưu tiên vòng eo. Hai chế độ giữ nguyên Level, số hiệp và khoảng số lần. Mục tiêu mới áp dụng từ hiệp tiếp theo.</p>
 <p><b>RIR</b> là số lần bạn ước tính còn làm được đúng kỹ thuật ngay khi dừng. Tập 8 lần và còn làm được 2 lần nữa thì chọn 2. Chọn 0 nếu không thể thêm lần nào đúng tư thế. Bạn không cần thử đến kiệt sức. Với bài từng bên, lấy bên còn ít sức hơn. Bài giữ tính giây chỉ theo dõi tư thế và thời gian.</p></details>
}
