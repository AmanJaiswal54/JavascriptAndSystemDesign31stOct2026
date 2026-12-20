// callback -> challenges: callback hell, inversion of control.


// Promise
// Object represent eventually completion of any async task [fullfiled, rejected]
// The Promise object represents the eventual completion (or failure) of an asynchronous operation [non-blocking] and its resulting value.


// full/rej wil get notify then/catch resolve/reject.
// Status: pending, fullfilled and rejected.


// Create
// 1) 

// let inst1 = new Promise((resolve, reject) => {
//     // resolve('Promise fulfilled');
//     setTimeout(() => {
//         reject('Promise rejected');
//     }, 4000);
// });
// console.log('inst1', inst1); // { state: 'pending', result: undefined }


// 2)
// let inst2 = Promise.resolve('Promise fulfilled');
// let inst2 = Promise.reject('Promise rejected');
// console.log('inst2', inst2); // { state: 'pending', result: undefined }

// resolve -> pending -> state: 'fulfilled'
// reject -> pending -> state: 'rejected'


// Consume
// 1
// inst2.finally(() => {
//     console.log('Inside Finally')
// }).then((res)=> {
//     console.log('res', res);
//     return Promise.reject('Promise rejected');
// }).catch((err) => {
//     console.log('err', err);
// }).then((res1)=> {
//     console.log('res1', res1);
// }).finally((arg) => {
//     console.log('Inside Finally', arg);
// }).finally((arg) => {
//     console.log('Inside Finally', arg);
// });

// 2
// inst2.then((res) => {
//     console.log('res', res);
//     return Promise.reject('Promise rejected');
// }, (err) => {
//     console.log('err', err);
// }).finally((arg) => {
//     console.log('Inside Finally', arg);
// }).then((res1)=> {
//     console.log('res1', res1);
// }).catch((err) => {
//     console.log('err', err);
// })



// myfetch('https://dummyjson.com/test').then((res) => {
//     console.log('res', res); // Readable Stream
//     return res.json();
// }).then((result) => {
//     console.log('result', result);
// });

// make a fetch method that will return you result {status: 'ok', method: 'GET'} and need to print the result inside div.
// function myfetch (url) {
//     return new Promise((res, rej) => {
//         res({
//             json: function () {
//                 return new Promise((resolve, reject) => {
//                     resolve({status: 'ok', method: 'GET'});
//                 })
//             }
//         })
//     }
// )}



// 4 methods/apis
// Promise.all([inst1, inst2]).then(() => {}).catch(() => {})
// Promise.allSettled()
// Promise.any()
// Promise.race()

// Polyfills for all the 4 methods/apis



// async function foo() {
//     try {
//         let res = await fetch('https://dummyjson.com/test');
//         const result = await res.json();
//         console.log('result', result); // {status: 'ok', method: 'GET'}
//     } catch (err) {
//         console.log('err', err);
//     }
// }
// foo();


// async function foo() {
//     return fetch('https://dummyjson.com/test').then((res) => {
//         console.log('res', res); // Readable Stream
//         return res.json();
//     })
// }

// let result = foo();
// result.then((result) => {
//         console.log('result', result); // {status: 'ok', method: 'GET'}
//     });

// foo().then((res) => {
//     console.log('res', res); // Readable Stream
//     return res.json();
// }).then((result) => {
//     console.log('result', result); // {status: 'ok', method: 'GET'}
// });
