function defaultCrop(){
 return {mode:'cover',zoom:100,x:50,y:0};
}
// All dimensions are percentages of the same 16:10 frame on any screen.
function applyCrop(img,crop=defaultCrop()){
 if(!img.naturalWidth)return;
 const ratio=(img.naturalWidth/img.naturalHeight)/1.6;
 const width=crop.zoom*(crop.mode==='fit'?Math.min(1,ratio):Math.max(1,ratio));
 const height=width/ratio;
 Object.assign(img.style,{
  width:width+'%',height:height+'%',
  left:(100-width)*crop.x/100+'%',top:(100-height)*crop.y/100+'%'
 });
}
function bindCrop(img,crop){
 img.onload=()=>applyCrop(img,crop);
 if(img.complete)applyCrop(img,crop);
}
