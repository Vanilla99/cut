import test from 'node:test'
import assert from 'node:assert/strict'
import {checkZones,centeredBars,formatName} from '../src/matte.mjs'
const bars={left:0,top:121,right:0,bottom:121},box={x:479,y:980,w:1040,h:64}
const check=(b=box,p=5,r=bars)=>checkZones(1998,1080,r,p,b)
test('caption in a black band is outside even though it lies within the 2K container',()=>{
 const r=check()
 assert.equal(r.state,'outside');assert.equal(r.pad.bottom,-85)
 assert.deepEqual(r.safe,{x:100,y:163,w:1798,h:754})
 assert.deepEqual(r.shift,{x:0,y:-127})
 const {y}=box
 assert.equal(check({...box,y:y-127}).state,'inside')
 assert.equal(check({...box,y:y-126}).state,'near')
 assert.equal(check({...box,y:y-85}).state,'near')
 assert.equal(check({...box,y:y-85},0).state,'inside')
})
test('explicit asymmetric masking and side margin use active dimensions',()=>{
 const r=check({x:10,y:78,w:740,h:100},5,{left:32,top:24,right:166,bottom:56})
 assert.deepEqual(r.shift,{x:112,y:0});assert.equal(r.dx,90);assert.equal(r.dy,50)
})
test('large text cannot be moved safely without resizing',()=>{
 const r=check({...box,w:1880,x:0});assert.equal(r.shift,null)
})
test('invalid values leave no estimate',()=>{
 assert.equal(check({...box,y:1049}).error,'box')
 assert.equal(check(box,NaN).error,'percent');assert.equal(check(box,2.577).error,'percent')
 assert.equal(check(box,5,{...bars,left:1998}).error,'bars')
 assert.equal(check(box,5,{...bars,top:1.1}).error,'bars')
})
test('letterboxing uses both dimensions and conserves pixels at odd sizes',()=>{
 assert.deepEqual(centeredBars(1998,1080,2048,858),{left:0,right:0,top:121,bottom:122})
 assert.deepEqual(centeredBars(1998,1080,16,9),{left:39,right:39,top:0,bottom:0})
 assert.deepEqual(centeredBars(2048,858,2048,858),{left:0,right:0,top:0,bottom:0})
 assert.equal(formatName(2048,858),'Scope 2K')
 assert.equal(formatName(3996,2160),'Flat 4K')
 assert.equal(formatName(1920,1080),'')
})
