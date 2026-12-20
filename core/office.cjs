'use strict';
async function writePresentation(PowerPoint,name,pages,browser,base,mark){
 const doc=new PowerPoint();
 const {width,height}=pages[0], density=Math.max(width,height)/13.3333333;
 doc.defineLayout({name:'MATTER',width:width/density,height:height/density});
 doc.layout='MATTER';doc.title=name;doc.author='';
 const isolate=await browser.newPage({viewport:{width,height},deviceScaleFactor:2});
 await isolate.route(/^https?:/,r=>r.abort());
 try{
  for(const p of pages){
   const slide=doc.addSlide();slide.background={color:p.bg.slice(1)};
   const notes=[p.notes];
   for(const o of p.items){
    const box={x:o.x/density,y:o.y/density,w:o.w/density,h:o.h/density,rotate:(o.rotate+360)%360};
    const font={fontSize:o.size*72/density,fontFace:o.face,color:o.c?.slice(1)};
    switch(o.kind){
    case 'text':
     slide.addText(o.value,{...box,...font,bold:o.bold,italic:o.italic,align:o.align,objectName:o.value.slice(0,30),margin:0,valign:'middle',wrap:false,paraSpaceAfter:0,paraSpaceBefore:0,lang:'zh-CN',lineSpacing:o.leading*font.fontSize});
     break;
    case 'shape':
     slide.addShape(doc.ShapeType[o.type],{...box,fill:{color:o.c.slice(1)},line:{transparency:100}});
     break;
    case 'table':
     slide.addTable(o.rows.map((row,i)=>row.map(text=>({text,options:i?{}:{fill:o.accent.slice(1),bold:true}}))),{...box,...font,autoPage:false,rowH:box.h/o.rows.length,margin:0.055,border:{type:'none'},valign:'middle',colW:o.rows[0].map(()=>box.w/o.rows[0].length)});
     break;
    case 'chart': {
     const size=font.fontSize;
     const series=[{name:o.unit,labels:o.labels.slice().reverse(),values:o.values.slice().reverse()}];
     slide.addChart(doc.ChartType.bar,series,{...box,barDir:'bar',barGrouping:'clustered',showTitle:true,title:o.unit,titleFontFace:o.face,titleFontSize:size,titleColor:font.color,showValue:true,showLegend:false,chartColors:[o.accent.slice(1)],catAxisLabelFontFace:o.face,catAxisLabelFontSize:size,catAxisLabelColor:font.color,valAxisMinVal:0,valAxisMaxVal:Math.ceil(Math.max(...o.values)*1.26),showValAxis:false,valAxisLabelPos:'none',catAxisLineShow:false,valAxisLineShow:false,valGridLine:{style:'none'},dataLabelPosition:'outEnd',dataLabelFormatCode:'#,##0.##',dataLabelColor:font.color,dataLabelFormatBold:false,dataLabelFontFace:o.face,dataLabelFontSize:size});
     notes.push(o.unit+' · '+o.source);
     break;
    }
    case 'image': {
     await isolate.setContent('<style>body{margin:0;background:transparent}</style>'+mark({...o,x:0,y:0,rotate:0}));
     await isolate.evaluate(()=>document.images[0].decode());
     const bytes=await isolate.locator('img').screenshot({omitBackground:true});
     slide.addImage({...box,data:'data:image/png;base64,'+bytes.toString('base64'),altText:o.alt,objectName:o.alt});
     break;
    }
    default: throw Error('Unsupported PPTX object '+o.kind);
    }
   }
   if(notes.some(Boolean))slide.addNotes(notes.filter(Boolean).join('\n'));
  }
  await doc.writeFile({fileName:base+'.pptx'});
 }finally{await isolate.close()}
}
module.exports={writePresentation};
