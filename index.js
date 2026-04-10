function sendMail(){
    var params ={
        name: document.getElementById("fp-user").value,
        email: document.getElementById("email").value,
        Message: document.getElementById("message").value,
    };
    
const serviceID = "service_m32tc0b";
 const templateID = "template_n3xzsfc";

    emailjs.send(serviceID, templateID, params)
    .then(res=>{
        document.getElementById("fp-user").value="";
        document.getElementById("email").value="";    
        document.getElementById("message").value="";
        console.log(res);
        alert("Your message sent successfully");
    })
    .catch(err=>console.log(err));
}