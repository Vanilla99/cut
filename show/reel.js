const credits=[
 [
  "Mike Jones",
  "8802319",
  "https://www.pexels.com/video/a-person-dipping-a-honey-dipper-in-a-jar-of-honey-8802319/"
 ],
 [
  "Mike Jones",
  "8803827",
  "https://www.pexels.com/video/a-person-putting-honey-on-the-fruits-in-the-bowl-8803827/"
 ],
 [
  "Darina Belonogova",
  "8004727",
  "https://www.pexels.com/video/a-person-mixing-matcha-using-a-bamboo-whisk-8004727/"
 ],
 [
  "Darina Belonogova",
  "8004729",
  "https://www.pexels.com/video/a-person-preparing-a-matcha-latte-8004729/"
 ],
 [
  "KoolShooters",
  "9736881",
  "https://www.pexels.com/video/a-person-designing-ceramic-cups-9736881/"
 ],
 [
  "KoolShooters",
  "9736882",
  "https://www.pexels.com/video/a-person-painting-a-ceramic-cup-9736882/"
 ],
 [
  "Kindel Media",
  "7578553",
  "https://www.pexels.com/video/video-of-a-house-interior-7578553/"
 ],
 [
  "Kindel Media",
  "7578544",
  "https://www.pexels.com/video/video-of-house-interior-7578544/"
 ],
 [
  "Kindel Media",
  "7578546",
  "https://www.pexels.com/video/video-of-a-house-interior-7578546/"
 ],
 [
  "Rene Strgar",
  "34874522",
  "https://www.pexels.com/video/luxurious-outdoor-patio-with-scenic-view-34874522/"
 ]
]

const $=n=>document.getElementById(n)
const route=new URL(location.href),code=route.searchParams.get('lang')
const en=code?code==='en':!/^zh\b/i.test(navigator.language)
const text=(zh,eng)=>en?eng:zh
if(en){
 document.documentElement.lang='en'
 document.title='Six cuts in 24 seconds | Editing, motion and 3D by Vanilla99'
 document.querySelectorAll('[data-en]').forEach(e=>e.textContent=e.dataset.en)
}
const cuts=[
 [0,4,'cover','三个动作，一起落拍','Hands in sync','拉起蜂蜜、打抹茶、在陶杯上勾线。三段竖片并排，下一组动作跟着节拍错开。','A thread of honey, the handle of a whisk and a line on a cup. Three vertical edits share a beat before the second set of actions cuts in one at a time.','看三条完整短片','Watch all three shorts','产品竖片','a product short'],
 [4,8,'rooms','横片转竖屏，灯还在画面里','Keep the light in frame','同一帧里，左边标出 4K 原片的取景范围，右边是跟着吊灯走的竖屏调色成片。还可以对照中岛和露台两处取景。','The moving box tracks the pendant lights in the 4K original. The vertical shot on the right is the graded result. Compare two more shots from the kitchen and terrace.','比较两套实拍素材','Compare both homes','房产实拍剪辑','a property film'],
 [8,11.5,'cabinet','为什么差了两厘米？','A two-centimetre snag','移门让出 58 厘米，抽面才 54 厘米。如果左侧留了 6 厘米，右侧还是被挡住 2 厘米。把整组抽屉往左挪 4 厘米再看。','The opening is 58 cm wide. A 54 cm drawer placed 6 cm from the left catches by 2 cm. Move the whole unit 4 cm left and watch the clearance change.','试推抽屉并改尺寸','Adjust the drawer','家具三维演示','a furniture animation'],
 [11.5,14,'museum','下颌张开的那一拍','On the chime','从全身推到头骨，颈椎逐节带动头部。第 13 秒的铃音对上张口幅度最大的一刻。原始四秒动画可逐帧、换角度看。','A camera push follows the neck turn. The chime at 13 seconds meets the widest point of the jaw. Scrub the four-second original or orbit the rig.','逐帧看模型','Inspect the rig','三维模型与动画','a rigged 3D model'],
 [14,17.25,'ratio','一行字怎么消失了？','Where did the showtime go?','把海报铺满 3∶1 屏幕，底下的放映时间就没了。完整保留画面时，左右各空 660 像素。看 36 秒操作片，或用自己的图试一次。','A poster fills a 3:1 wall but loses the showtime. Fitting it inside the screen restores the text, with 660 pixels empty on each side. See the walkthrough or test a frame.','看演示和实际工具','Watch the demo','软件操作讲解','a software walkthrough'],
 [18,21.48,'credits','同台四人，换屏怎么排？','Four people, two screens','先看胶片盘特写和四人同台，再切到完整的横屏版。人名、照片和奖项分别重新排过。活动与人物为虚构示例。','The reel opens on a close-up of a film spool. Four honorees then appear on a wide stage. Compare the separately composed widescreen and projector versions of this fictional event.','对照大屏与投影版','Compare two layouts','活动大屏和颁奖片','an event opener']
]
const video=$('film'),rows=Array.from(document.querySelectorAll('#cuts li'))
let current=-1,loop=null,playingOne=-1,typed=false,manuallyChosen=false
const selected=rows.findIndex(r=>r.querySelector('button').dataset.id===route.searchParams.get('cut'))
function here(i){
 const u=new URL(location.href);u.hash='';u.search=''
 u.searchParams.set('lang',en?'en':'zh')
 if(i>=0)u.searchParams.set('cut',rows[i].querySelector('button').dataset.id)
 return u
}
$('langs').onclick=()=>{
 const u=here(playingOne>=0?playingOne:selected)
 u.searchParams.set('lang',en?'zh':'en')
 location.href=u.href
}
$('sources').addEventListener('toggle',()=>{if($('sources').open&&location.hash==='#sources')$('sources').scrollIntoView()})
function viewCredits(){if(location.hash==='#sources')$('sources').open=true}
document.querySelector('a[href="#sources"]').onclick=()=>{$('sources').open=true}
window.addEventListener('hashchange',viewCredits)
viewCredits()
const by=new Map()
for(const [photographer,num,url] of credits){
 if(!by.has(photographer)){
  let el=document.createElement('li')
  el.textContent=photographer
  $('links').append(el);by.set(photographer,el)
 }
 let a=document.createElement('a');a.textContent='#'+num;a.href=url
 by.get(photographer).append(a)
}
rows.forEach((row,i)=>{
 const a=row.querySelector('a'),b=row.querySelector('button')
 if([2,3,4,5].includes(i)){
  let u=new URL(a.href);u.searchParams.set('lang',en?'en':'zh');a.href=u.href
 }
 b.onclick=()=>play(i)
 $('kind').add(new Option(b.querySelector('span').textContent,String(i)))
})
function fillBrief(){
 const i=Number($('kind').value),r=cuts[i]
 $('draft').value=text('想咨询'+r[9]+'。参考选集第 '+(i+1)+' 段。使用场景和屏幕尺寸____，预计片长____，已有素材____，希望使用日期____。能先确认一小段的交付范围和费用吗？','I am looking for '+r[10]+', like cut '+(i+1)+'. The setting and aspect ratio are ____. The target length is ____. Available material includes ____. My target date is ____. Could we discuss the scope and cost of a short first pass?')
 let dest=$('method')
 if(en){
  dest.textContent='Public GitHub thread ↗'
  dest.href='https://github.com/Vanilla99/cut/issues/new?title='+encodeURIComponent('Question about '+r[10])
  $('help').textContent='GitHub issues are public. Please omit names, contacts and private footage. The text stays here until you copy it. Details, fees and timing would need separate agreement.'
 }else dest.href='https://www.bilibili.com/video/'+(i>=4?'BV1oZ2LzrEup':'BV1Ea25z6Esn')+'/'
 $('copied').textContent=''
}
$('draft').oninput=()=>{typed=true;$('copied').textContent=''}
$('kind').onchange=()=>{manuallyChosen=true;typed=false;fillBrief()}
function note(i){
 if(i===current)return
 current=i
 const r=cuts[i]
 $('index').textContent='0'+(i+1)+' / 06'
 $('story').textContent=text(r[3],r[4])
 $('desc').textContent=text(r[5],r[6])
 $('example').textContent=text(r[7],r[8])+' ↗'
 $('example').href=rows[i].querySelector('a').href
 rows.forEach((el,j)=>el.querySelector('button').setAttribute('aria-pressed',String(i===j)))
 if(!typed&&!manuallyChosen){$('kind').value=String(i);fillBrief()}
}
function paint(){
 const t=video.currentTime||0
 $('counter').textContent='00:'+String(Math.floor(t)).padStart(2,'0')
 $('progress').style.width=(100*t/24)+'%'
 if(playingOne>=0 && t>=cuts[playingOne][1]-.024){
  const k=playingOne;playingOne=-1;video.pause()
  video.currentTime=cuts[k][1]-1/24;note(k)
  return
 }
 const j=cuts.reduce((z,r,i)=>r[0]<=t?i:z,0)
 note(playingOne>=0?playingOne:j)
}
function tick(){
 paint()
 if(!video.paused&&!video.ended)loop=requestAnimationFrame(tick)
}
function dismiss(){
 $('play').hidden=true;document.body.classList.remove('ready');video.controls=true
}
async function play(i){
 dismiss()
 $('notice').textContent=''
 const start=i<0?0:cuts[i][0]
 playingOne=i
 note(Math.max(0,i))
 if(video.getBoundingClientRect().top<0)video.scrollIntoView({block:'center'})
 try{
  video.currentTime=start
  await video.play()
 }catch(err){
  if(err.name==='AbortError')return
  $('notice').textContent=text('视频未能启动，请使用播放器的播放按钮。','Please use the video controls to start playback.')
 }
}
video.addEventListener('seeking',()=>{
 if(playingOne>=0&&(video.currentTime<cuts[playingOne][0]-.1||video.currentTime>cuts[playingOne][1]+.1))playingOne=-1
})
video.addEventListener('play',()=>{dismiss();cancelAnimationFrame(loop);tick()})
video.addEventListener('timeupdate',paint)
video.addEventListener('pause',()=>cancelAnimationFrame(loop))
video.addEventListener('error',()=>{$('notice').textContent=text('影片加载失败，仍可从列表打开每件完整作品。','The reel could not load. Individual project links are still available.')})
video.setAttribute('aria-label',text('24 秒作品选集','24-second showreel'))
$('all').onclick=()=>play(-1)
$('play').onclick=()=>play(selected)
video.controls=false
document.body.classList.add('ready')
if(selected>=0){
 const still=cuts[selected]
 video.poster=still[2]+'.jpg'
 $('playlabel').textContent=text('播放本段','Play cut')
 $('play').querySelector('small').textContent=rows[selected].querySelector('time').textContent
 $('counter').textContent=rows[selected].querySelector('time').textContent
 $('progress').style.width=(100*still[0]/24)+'%'
}
note(Math.max(0,selected))
async function copyValue(value,area,field){
 const out=$(area)
 try{
  await navigator.clipboard.writeText(value)
  out.textContent=field?text('文字已复制，尚未发送。','Copied. Nothing was sent.'):text('链接已复制。','Link copied.')
 }catch{
  if(field){field.focus();field.select();out.textContent=text('已选中文字，请手动复制。','Text selected. Copy it manually.')}
  else {const link=document.createElement('input');link.value=value;link.readOnly=true;link.setAttribute('aria-label',text('链接','Link'));out.replaceChildren(link);link.focus();link.select()}
 }
}
$('copy').onclick=()=>copyValue($('draft').value,'copied',$('draft'))
$('share').onclick=()=>copyValue(here(-1).href,'notice')
$('moment').onclick=()=>copyValue(here(current).href,'notice')
