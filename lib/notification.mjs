export function notificationConfig(env=process.env) {
  const endpoint=env.OSN_NOTIFICATION_URL;
  const token=env.OSN_NOTIFICATION_TOKEN;
  if(endpoint||token){
    if(!endpoint||!token)return null;
    const url=URL.parse(endpoint);
    return url?.protocol==="https:"&&!url.username&&!url.password ? {kind:"webhook",url,token} : null;
  }
  const region=env.AWS_REGION;
  const from=env.OSN_SES_FROM;
  const to=env.OSN_SHARED_INBOX;
  const configurationSet=env.OSN_SES_CONFIGURATION_SET;
  const address=/^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/;
  return region&&from&&to&&address.test(from)&&address.test(to) ?
    {kind:"ses",region,from,to,configurationSet} : null;
}

export function sesNotification(config,item) {
  return {
    Source:config.from,
    Destination:{ToAddresses:[config.to]},
    ConfigurationSetName:config.configurationSet,
    Tags:[{Name:"corporate_enquiry",Value:String(item.reference)}],
    Message:{
      Subject:{Charset:"UTF-8",Data:"OSN corporate enquiry "+item.reference},
      Body:{Text:{Charset:"UTF-8",Data:[
        "A new corporate enquiry has been recorded.",
        "Reference: "+item.reference,"Interest: "+item.interest,"Source: "+item.source,
        "Sign in to the approved private intake workflow to review and follow up."
      ].join("\n")}}
    }
  };
}

export async function notificationSender(config) {
  if(config.kind==="ses"){
    const {SESClient,SendEmailCommand}=await import("@aws-sdk/client-ses");
    const client=new SESClient({region:config.region,maxAttempts:1});
    return async item=>{
      const result=await client.send(new SendEmailCommand(sesNotification(config,item)),{abortSignal:AbortSignal.timeout(10000)});
      return result.MessageId??null;
    };
  }
  return async item=>{
    const response=await fetch(config.url,{method:"POST",redirect:"error",signal:AbortSignal.timeout(10000),
      headers:{"Content-Type":"application/json",Authorization:"Bearer "+config.token,"Idempotency-Key":String(item.reference)},
      body:JSON.stringify({reference:item.reference,interest:item.interest,source:item.source})});
    await response.body?.cancel();
    return response.ok?"accepted":null;
  };
}
