// 'use strict'
// 'this' keyword
// The this keyword refers to the context where a piece of code is supposed to run. | object.


// GEC


// 1. GEC + commonJS

// // BROWSER + GEC + main thread
// console.log(this); // window 
// // NODEJS + GEC + main thread
// console.log(this); // global 
// // BROWSER + GEC + different thread [webworker]
// console.log(this); // some other global object 'worker'

// // 2. GEC + ES module

// // BROWSER + GEC + main thread
// console.log(this); // undefined 
// // strict
// console.log(this); // window

// console.log(globalThis);


// FUNCTION


// normal ~ declartion, statement or expression
// 'non strict'
// function decl () {
//     console.log('function decl this non-strict', this); // undefined -> ['this' substitution] -> window
// }
// decl();

// strict
// function decl () {
//     console.log('function decl this strict', this); // undefined !['this' substitution]
// }
// decl();

// strict + fn expression
// var exp = function () {
//     console.log('function expression this strict', this); // window
// }
// window.exp();

// arrow function
// const arr = () => {
//     console.log('function arr this strict/non-strict', this); // window
// }
// arr();


// OBJECT


// let obj = {
//     meth1: function () {
//         console.log('meth 1', this); // obj {meth1, arr1}
//     },
//     arr1: () => {
//         console.log('arr 1', this); // window
//     }
// }
// obj.meth1();
// obj.arr1();

// let obj = {
//     meth1: function () {
//         // console.log('this') // obj
//         // const meth2 = function () {
//         //     console.log('meth 2', this); // window
//         //     // const meth3 = function () {
//         //     //     console.log('meth 3', this); // window
//         //     //     const meth4 = function () {
//         //     //         console.log('meth 4', this); // window
//         //     //     };
//         //     //     meth4();
//         //     // };
//         //     // meth3();
//         // };
//         // meth2();

//         const arr2 = () => {
//             console.log('arr 2', this); // obj
//             let obj2 = {
//                 arr3: () => {
//                     console.log('arr 3', this); // obj2 {arr3: fn} | obj { meth1: fn}
//                     const arr4 = () => {
//                         console.log('arr 4', this); // obj2 | obj
//                     };
//                     arr4();
//                 },
//             }
//             obj2.arr3();
//         };
//         arr2();
//     },
// }
// obj.meth1();


// CONSTRUCTOR


// class Person {
//     constructor(fName, lName) {
//         this.firstName = fName;
//         this.lastName = lName;
//         this.getDetail1 = function () {
//             console.log(`Hello My name is ${this.firstName} ${this.lastName}`)
//         };
//         // this.getDetail3 = () => {
//         //     console.log(`Hello Arrow! My name is ${this.firstName} ${this.lastName}`)
//         // }
//     }
//     getDetail2 () {
//             console.log(`Hello World! My name is ${this.firstName} ${this.lastName}`)
//     };
// }

// var inst = new Person('rahul', 'jain'); // this -> inst
// inst.getDetail1();
// console.log(inst); // {firstName, lastName, getDetail}
// inst.getDetail2();
// inst.getDetail3();


// CALL, APPLY and BIND


// function getDetails () {
//         console.log(`Hello World! My name is ${this.firstName} ${this.lastName}`)
//     }

// let obj1 = {
//     firstName: 'rahul',
//     lastName: 'jain',
//     // getDetails: () {
//     //     console.log(`Hello World! My name is ${this.firstName} ${this.lastName}`)
//     // }
// }

// // obj1.getDetails();


// let obj2 = {
//     firstName: 'akshay',
//     lastName: 'jain',
// }

// getDetails.call(obj1); // obj2.getDetails
// getDetails.apply(obj2); // obj2.getDetails
// getDetails.bind(obj2)(); // obj2.getDetails
// // console.log(obj2)

// --------------------------------------------------------------------------------------------------------------------------------------------






// CommonJS (bydefault) (type="common")
// module.exports = 
// require('path')


// ES Module (type="module") "closure"
// import a from 'path';
// export default/export const 





// refer to variable/function context of environment.

// object where it being called/present: 
// browser -> window
// function -> function
// arrow fn -> parent function
// object -> its own instance

// strict mode -> global reference/undefined
// non-strict mode -> window
// object -> object method
// constructor

// refer to execution context
