var x=10;
var x=20;
let a=30;
a="hello"
const b=40;

const output = document.getElementById('output')
if (output) {
  output.textContent = `var x = ${x}; let a = "${a}" (${typeof a}); const b = ${b}.`
}