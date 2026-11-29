// Topic: Session 1
// JS is sync single threaded Non-Blocking, it can be run anywhere [RUN TIME ENV i.e  JS ENGINE]
// Execution Context
// Hoisting
// Scoping



// sync and async
// interpreter [JS] vs compiler [JAVA]
// var a = 1;
// let b = 2;
// const c = 3;

// setTimeout(() => {
//     var a = 10;
// }, 2000);


// app.syncFile('api', callbck); // 10 + 15 => 25 mins
// app.asyncFile('api', callbck); // NODEJS => 15 mins


// logic


// logger -> btn, navigation  T1 
// monitoring -> traffic number   T2
// GB/MB ~ 10 mins T3
// GB/MB ~ 15 mins T4


// single threaded vs multi threaded
// 2 sec
// 3 sec/ms
// 10 mins
// 15 mins


//  multi threads [JAVA]

// logger -> btn, navigation  T1 (main thread) 
// monitoring -> traffic number   T1 (main thread) 
// GB/MB ~ 10 mins T1 (main thread) 
// GB/MB ~ 15 mins T1 (main thread)  

// macro and micro queues, webworker.

// c/c++ [OS kernel <-> browser, network]



// Temporal DeadZone [TDZ]

// console.log('a.b.c'); //

// var a = 1; // undefined -> 1 -> 4
// let b = 2; // value unavailable -> 2 -> 5
// const c = 3; // value unavailable -> 3
// console.log('global', a, b, c); // 1, 2, 3

// foo(c);

// function foo (c) { // fn declaration/statement
//     a = 4; // undefined -> 1
//     c = 15; // Type ERROR
//     b = 5; // value unavailable -> 2
//     console.log(b); // 5
//     z = 10; 
//     console.log('function', a, b, c, z); // 4, 5, 3
// }

// console.log('END', a, b, c, z); // 1, 2, 3 | 1, 5, 3 | 4, 5, 3 -> 1, 5, 3


// Diff betn var, let and const -> scoping level
// let and const -> block [if, for] | !re-declaration | re - assign [let], !re - assign [const]
// var -> global | function | re-declaration | re - assign

// Execution Context [2 phases]
// 1) Memory Creation
// 2) Code Execution



// Scope (3 types) -> 
// Global -> var, let and const
// Function -> 'function', '=>' 
// Block -> if, for, while, do while, switch-case

// Execution Context (2 types) -> 
// Global Execution Context 'anonymous'
// Function Execution Context 'name of function'


// pushed and poped in a Call Stack
// foo
// anonymous




// let a = 10;  // script a = value unav -> 10
// {
//   let a = a + 10; // let a = a [value unavailble] + 10
//   console.log(a);
// }


// two file uploads, have 10mins and 15mins.
// JavaScript will complete it both by max 15mins. 
// But with JS, 10mins and then 15mins, 
// so total 25mins.
// Is it not  a disadvantage of JS? You can answer  after the lecture ends


// // Web API
// F1 -> 10
// F2 -> 15
// queue  F1, F2  -> MT




