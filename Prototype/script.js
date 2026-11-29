// Prototype:
// object inherits the properties 
// methods from other object
// blueprint of the next obj instance / instance creation

// mechanism where one (first: variables that we defined) object inherits the properties/methods from other (second: __proto__) object.
// mechanism where one (first: instances) object inherits the properties/methods from other (second: CF/CC) object.

// let str = 'hello';
// // let str1 = new String('hello');
// console.log(str.__proto__); // String.prototype // { all prop/meth}
// console.log(String.prototype); // String.prototype // { all prop/meth}
// console.log(str.__proto__ === String.prototype);
// console.log(str.__proto__.__proto__); // Object.prototype
// console.log(Object.prototype);
// console.log(str.__proto__.__proto__ === Object.prototype);
// console.log(str.__proto__.__proto__.__proto__); // null

// abstraction, polymorphi, inheritance, encapcualtion

// console.log(str.hasOwnProperty('l'));

// // BluePrint -> __proto__
// class PersonCC { 
//     constructor(name, age) {
//         this.name = name;
//         this.age = age;
//         this.getDetail = function () {
//             return `my name is ${this.name} and I am ${this.age} yrs old`
//         }
//     }
// }

// function PersonCF (name, age){ 
//     this.name = name;
//     this.age = age;
//     this.getDetail = function () {
//             return `my name is ${this.name} and I am ${this.age} yrs old`
//     }
// }



// let inst1 = new Person('Ankit', 30); // instance -> object | inst -> variables that we defined
// let inst2 = new PersonCF('Ankit', 30); // instance -> object | inst -> variables that we defined
// console.log(inst2.name);
// console.log(inst2.age);
// console.log(inst2.getDetail());




// Polyfills: copying of existing functionality
// custom methods to replicate the predefined/inbuilt methods

// Polyfills: 


// str.replaceAll()
// chrome > 25.0.0
// less than 25.0.0


// let arr = [1, 'helllo', 3, 4, 5];

// function callbackFn (value, index) {
//     return value * 10;
// }
// let newArr = arr.map(callbackFn); 

// console.log('arr', arr); // [1, 2, 3, 4, 5];
// console.log('newArr', newArr);// [10, 20, 30, 40, 50];




// if (!Array.prototype.map) {
//     Array.prototype.map = function(cb) {
//         const inputArr = this;
//         let outputArr = [];
//         for(let i = 0;i<inputArr.length;i++) {
//             let result = cb(inputArr[i], i);
//             outputArr.push(result);
//         }
//         return outputArr;
//     }
// }


// Array.prototype.myMap1 = function(cb) {
//     const inputArr = this;
//     let outputArr = [];
//     for(let i = 0;i<inputArr.length;i++) {
//         let result = cb(inputArr[i], i);
//         outputArr.push(result);
//     }
//     return outputArr;
// }

// let newArrCust = arr.myMap1(callbackFn); 
// console.log('newArrCust', newArrCust);// [10, 20, 30, 40, 50];




// push -> method
// arr[arr.length + 1] = value

// push/pop -> O(1) ~ constant
// unshift/shift -> O(n) coz of the re-indexing




