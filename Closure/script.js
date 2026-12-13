// Closure: fn bundled together with its lexical scope
// inner fn retains the access of parent function lexical scope even when outer fn executed.

// function outer (y) {
//     let x = 3;
//     let z = 20;
//     function inner() {
//         console.log('x', x); // 3 -> 10
//     }
//     x = 10;
//     return inner;
// }


// // let innerFn = outer(); // innerFn ->  function inner() {console.log('x', x);}
// // innerFn(); 

// outer()();

// Currying

// function sum(x) {
//     return function (y) {
//         return function (z) {
//             return function (a) {
//                 return function (c) {
//                     return x + y + z + a + c;
//                 }
//             }
//         }
//     }
// }


// let result = sum(1)(2)(3)(4)(4);
// console.log('result', result);


// General Solution
// function sum(x) { //  6
//     return function (y) { // 3
//         if (!y) {
//             return x;
//         } else {
//             return sum(x + y); // 3 + 3 = 6
//         }
//     }
// }

// let result = sum(1)(2)(3)(1)(2)(3)(1)(2)(3)(1)(2)(3)(1)(2)(3)(1)(2)(3)(1)(2)(3)(1)(2)(3)();
// console.log('result', result);

// sum(1, 10)(2, 20, 200)(3)(1, 10, 100, 1000)(2, 20)(3, 20, 300, 3000, 30000)();
// sum(1)(2)(3)(1)(2); + the length of total fn set is 5


// Memoization
// In-memory cache


// function memoize(inputFn) { // inputFn -> square
//     let cache = {};
//     return function (num) { // num -> inputValue | 10. function (num) {} -> resultFn

//         console.log('cache', cache)
//         let stringifyNum = JSON.stringify(num);
//         if (cache[stringifyNum]) {
//             console.log(`received from cache ${num} - ${cache[stringifyNum]}`);
//             return cache[num];
//         } else {
//             let result = inputFn(num);
//             cache[stringifyNum] = result; // {}, 10, 100 -> {10: 100, 5: 25}
//             console.log(`computed`);
//             return result
//         }
//     }
// }

// function square(n) {
//     let sum = 0;
//     for(let i = 1;i<=1000000000;i++) {
//         sum = sum + i;
//     }
    
//     return n * n;
// }
// // console.log('result', square(10)) // 100;
// // console.log('result', square(10)) // 100;
// // console.log('result', square(10)) // 100;


// let resultFn =  memoize(square); // HOF
// console.log('result', resultFn(10)) // 100;
// console.log('result', resultFn(5)) // 25;
// console.log('result', resultFn(10)) // 100;
// console.log('result', resultFn(10)) // 100;
// console.log('result', resultFn(5)) // 25;
// console.log('result', resultFn(20)) // 400;



// Realuse case of memoization
// flipkart.com?product=iphone -> iphone json response 20 obj
// flipkart.com?product=samsung -> samsung devices json response 20 obj
// flipkart.com?product=car -> car json response 15 obj
// flipkart.com?product=iphone -> iphone json response 20 obj


// Least Recent Use [LRU Cache]
// FIFO

// Async
// // Browser
// MicroTask Queue
// MacroTask Queue
// // NodeJS
// Timer Queue -> settime, setinterval
// Poll Queue -> fs, http
// Check Queue -> setImmediate
// Close Queue -> socket close
// nextTick Queue
// Promise Queue



// (function() {
//     let a = 10;
//     var b = 20;

//     // 100 LOC
// })();


