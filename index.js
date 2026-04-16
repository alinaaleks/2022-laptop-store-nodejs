// core node modules
// fs => file system
const fs = require('fs');
const http = require('http');
const url = require('url');

// __dirname - home folder
const json = fs.readFileSync(`${__dirname}/data/data.json`, 'utf-8');
const laptopData = JSON.parse(json);

const replaceTemplate = function(originalHtml, laptop) {
  let output = originalHtml.replaceAll('{%PRODUCTNAME%}', laptop.productName);
  output = output.replaceAll('{%IMAGE%}', laptop.image);
  output = output.replaceAll('{%PRICE%}', laptop.price);
  output = output.replaceAll('{%SCREEN%}', laptop.screen);
  output = output.replaceAll('{%CPU%}', laptop.cpu);
  output = output.replaceAll('{%STORAGE%}', laptop.storage);
  output = output.replaceAll('{%RAM%}', laptop.ram);
  output = output.replaceAll('{%DESCRIPTION%}', laptop.description);
  output = output.replaceAll('{%ID%}', laptop.id);
  return output;
};

// callback fn fired each time when someone accesses the server (request, response)
// In real world we need to handle errors!!!
const server = http.createServer((req, res) => {
  // true stands for to be parsed as an obj
  const pathName = url.parse(req.url, true).pathname;
  const id = url.parse(req.url, true).query.id;
  
  // Implement routing (change of pathname)
  // PRODUCTS OVERVIEW
  if(pathName === '/products' || pathName === '/') {
    res.writeHead(200, { 'Content-type': 'text/html'} );
    
    fs.readFile(`${__dirname}/templates/template-overview.html`, 'utf-8', (err, data) => {

      let overviewOutput = data;

      fs.readFile(`${__dirname}/templates/template-card.html`, 'utf-8', (err, data) => {

        const cardsOutput = laptopData.map(el => replaceTemplate(data, el)).join('');
      
        overviewOutput = overviewOutput.replace('{%CARDS%}', cardsOutput);
        res.end(overviewOutput);
      });
    });
  }

  // LAPTOP DETAIL
  else if(pathName === '/laptop' && id < laptopData.length) {
    res.writeHead(200, { 'Content-type': 'text/html'} );
    
    fs.readFile(`${__dirname}/templates/template-laptop.html`, 'utf-8', (err, data) => {
      const output = replaceTemplate(data, laptopData[id]);
      res.end(output);
    });
  }

  // IMAGES
  else if((/\.(jpg|jpeg|png|gif)$/i).test(pathName)) {
    fs.readFile(`${__dirname}/data/img${pathName}`, (err, data) => {
      res.writeHead(200, { 'Content-type': 'image/jpg'} );
      res.end(data);
    });
  }

  // CSS
  else if((/.\.css$/).test(pathName)) {
    console.log((/.\.css$/).test(pathName));
    console.log(pathName);
    console.log(`${__dirname}${pathName}`);
    fs.readFile(`${__dirname}${pathName}`, (err, data) => {
      res.writeHead(200, { 'Content-type': 'text/css'} );
      res.end(data);
    });
  }

  // URL NOT FOUND
  else {
    res.writeHead(404, { 'Content-type': 'text/html'} );
    res.end('URL WAS NOT FOUND');
  }


});

// and in order for this to start running - we need to listen for incoming requests at port 1337 of this ip-address (127.0.0.1)
// port, localhost (current computer), callback fn
server.listen(1337, '127.0.0.1', () => {
  console.log('Listening for requests now');
});