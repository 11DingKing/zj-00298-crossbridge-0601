const badCode = function (name, age) {
  console.log('Hello ' + name + ' you are ' + age + ' years old')
  return { name: name, age: age }
}

badCode('test', 20)
