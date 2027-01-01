package vn.tuan.glass;

import android.app.*;
import android.content.*;
import android.net.Uri;
import android.provider.MediaStore;
import android.os.Bundle;
import android.speech.RecognizerIntent;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import java.util.Locale;
import android.webkit.*;
import android.widget.Toast;
import org.json.JSONObject;
import java.util.List;

public class Main extends Activity {
    private static final String HOME="https://atuannguyen189-it.github.io/tuangoogle89/";
    private WebView page;
    private ValueCallback<Uri[]> picker;
    private Uri capture;
    private String pending;
    private boolean ready, canSpeak;
    private TextToSpeech voice;
    private WebMessagePort speechPort;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        voice=new TextToSpeech(this,status->canSpeak=status==TextToSpeech.SUCCESS);
        page=new WebView(this);
        setContentView(page);
        WebSettings prefs=page.getSettings();
        prefs.setJavaScriptEnabled(true);
        prefs.setDomStorageEnabled(true);
        prefs.setAllowFileAccess(false);
        prefs.setAllowContentAccess(false);
        prefs.setGeolocationEnabled(false);
        prefs.setCacheMode(WebSettings.LOAD_NO_CACHE);
        prefs.setUserAgentString(prefs.getUserAgentString()+" TuanGlass/2.3");
        page.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView w,ValueCallback<Uri[]> c,FileChooserParams p){
                if(!trusted() || picker!=null)return false;
                picker=c;
                String accept=String.join(",",p.getAcceptTypes()).toLowerCase(Locale.ROOT);
                if(p.isCaptureEnabled()&&(accept.contains("image")||accept.contains("video"))){
                    boolean video=accept.contains("video");
                    try {
                        capture=Capture.create(Main.this,video);
                        Intent camera=new Intent(video?MediaStore.ACTION_VIDEO_CAPTURE:MediaStore.ACTION_IMAGE_CAPTURE);
                        camera.putExtra(MediaStore.EXTRA_OUTPUT,capture);
                        camera.setClipData(ClipData.newRawUri("output",capture));
                        camera.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION|Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        startActivityForResult(camera,13);
                    } catch(ActivityNotFoundException|SecurityException|IllegalStateException ex){
                        capture=null;picker=null;c.onReceiveValue(null);message("Không mở được máy ảnh. Hãy chọn từ thư viện.");
                    }
                    return true;
                }
                boolean multiple=p.getMode()==FileChooserParams.MODE_OPEN_MULTIPLE;
                if(accept.contains("pdf")||accept.contains("text/")||accept.contains(".txt")){
                    Intent documents=new Intent(Intent.ACTION_OPEN_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*")
                        .putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"application/pdf","text/plain","text/csv","text/markdown","application/json","application/vnd.ms-excel","video/*"})
                        .putExtra(Intent.EXTRA_ALLOW_MULTIPLE,multiple);
                    try{startActivityForResult(documents,10);}
                    catch(ActivityNotFoundException|SecurityException e){
                        picker=null;c.onReceiveValue(null);message("Không mở được trình chọn tệp.");
                    }
                }else{
                    openGallery(multiple);
                }
                return true;
            }
        });
        page.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request){
                Uri uri=request.getUrl();
                String prefix=HOME+"vision/";
                String url=uri.toString();
                if(!"GET".equals(request.getMethod()) || !url.startsWith(prefix)) return null;
                String file=url.substring(prefix.length());
                if(!file.matches("[a-zA-Z0-9_.-]+") || file.contains("..")) return null;
                String type=file.endsWith(".js")?"application/javascript":
                    file.endsWith(".json")?"application/json":
                    file.endsWith(".wasm")?"application/wasm":"application/octet-stream";
                try {
                    return new WebResourceResponse(type,file.endsWith(".js")||file.endsWith(".json")?"UTF-8":null,
                        getAssets().open("vision/"+file));
                } catch(java.io.IOException unavailable){return null;}
            }
            @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){
                if(!r.isForMainFrame())return false;
                Uri u=r.getUrl();
                if(HOME.equals(u.toString()))return false;
                if(!r.hasGesture())return true;
                if("tuanglass://voice".equals(u.toString()) && trusted())listen(11);
                else if("tuanglass://ask".equals(u.toString())&&trusted())listen(12);
                else if("https".equals(u.getScheme())){
                    try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(ActivityNotFoundException e){message("Không mở được liên kết");}
                }
                return true;
            }
            @Override public void onPageFinished(WebView w,String url){
                if(HOME.equals(url)&&trusted()){ready=true;connectSpeech();dispatch();}
            }
            @Override public void onReceivedError(WebView w, WebResourceRequest r, WebResourceError e){
                if(r.isForMainFrame())retry();
            }
            @Override public void onReceivedHttpError(WebView w,WebResourceRequest r,WebResourceResponse res){
                if(r.isForMainFrame())retry();
            }
        });
        pending=getIntent().getAction();
        page.loadUrl(HOME);
    }
    // Use the system photo grid (including compatible backports), never DocumentsUI.
    private void openGallery(boolean multiple){
        Intent photos=new Intent(MediaStore.ACTION_PICK_IMAGES).setType("image/*");
        if(multiple)photos.putExtra(MediaStore.EXTRA_PICK_IMAGES_MAX,5);
        try{
            startActivityForResult(photos,10);
            return;
        }catch(ActivityNotFoundException|SecurityException|IllegalArgumentException unavailable){
            // Older Android versions can delegate image selection to a gallery application.
        }
        Intent gallery=new Intent(Intent.ACTION_PICK)
            .setDataAndType(MediaStore.Images.Media.EXTERNAL_CONTENT_URI,"image/*")
            .putExtra(Intent.EXTRA_ALLOW_MULTIPLE,multiple);
        try{startActivityForResult(gallery,10);}
        catch(ActivityNotFoundException|SecurityException e){
            ValueCallback<Uri[]> cb=picker;
            picker=null;
            cb.onReceiveValue(null);
            message("Không tìm thấy ứng dụng Bộ sưu tập ảnh trên máy.");
        }
    }
    private void connectSpeech(){
        if(speechPort!=null)speechPort.close();
        WebMessagePort[] ports=page.createWebMessageChannel();
        speechPort=ports[0];
        speechPort.setWebMessageCallback(new WebMessagePort.WebMessageCallback(){
            @Override public void onMessage(WebMessagePort port,WebMessage event){
                if(!trusted()||port!=speechPort)return;
                try {
                    JSONObject cmd=new JSONObject(event.getData());
                    if(cmd.optBoolean("cancel")){voice.stop();return;}
                    int id=cmd.getInt("id");
                    String text=cmd.getString("text");
                    if(!canSpeak||text.length()>TextToSpeech.getMaxSpeechInputLength()||
                       voice.setLanguage(Locale.forLanguageTag(cmd.getString("lang")))<0||
                       voice.speak(text,TextToSpeech.QUEUE_FLUSH,null,Integer.toString(id))==TextToSpeech.ERROR)
                        reply(Integer.toString(id),false);
                }catch(Exception ignored){}
            }
        });
        voice.setOnUtteranceProgressListener(new UtteranceProgressListener(){
            public void onStart(String id){}
            public void onDone(String id){reply(id,true);}
            public void onError(String id){reply(id,false);}
        });
        page.postWebMessage(new WebMessage("tts",new WebMessagePort[]{ports[1]}),Uri.parse("https://atuannguyen189-it.github.io"));
    }
    private void reply(String id,boolean ok){
        runOnUiThread(()->{if(speechPort!=null)speechPort.postMessage(new WebMessage(id+(ok?":end":":error")));});
    }
    private boolean trusted(){return HOME.equals(page.getUrl());}
    private void retry(){
        if(isFinishing()||isDestroyed())return;
        ready=false;
        new AlertDialog.Builder(this).setMessage("Không tải được Tuấn Google. Hãy kiểm tra mạng.")
            .setPositiveButton("Thử lại",(d,i)->page.loadUrl(HOME)).setNegativeButton("Đóng",(d,i)->finish()).show();
    }
    private void message(String s){Toast.makeText(this,s,Toast.LENGTH_SHORT).show();}
    private void listen(int code){
        Intent i=new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE,"vi-VN");
        try{startActivityForResult(i,code);}catch(ActivityNotFoundException e){message("Thiết bị chưa có dịch vụ nhận dạng giọng nói");}
    }
    @Override protected void onNewIntent(Intent i){super.onNewIntent(i);pending=i.getAction();dispatch();}
    private void dispatch(){
        if(!ready||!trusted()||pending==null)return;
        String action=pending;
        pending=null;
        if("chat".equals(action)||"translate".equals(action)||"photo".equals(action)||"voice".equals(action))
            page.evaluateJavascript("window.tuanAction?.("+JSONObject.quote(action)+")",null);
    }
    @Override protected void onActivityResult(int req,int result,Intent data){
        super.onActivityResult(req,result,data);
        if(req==13&&picker!=null&&capture!=null){
            Uri out=capture;
            capture=null;
            revokeUriPermission(out,Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
            java.io.File file=Capture.resolve(this,out);
            Uri resultUri=null;
            if(result==RESULT_OK){
                if(file.length()>0)resultUri=out;
                else if(data!=null&&data.getData()!=null&&"content".equals(data.getData().getScheme())
                    &&!out.getAuthority().equals(data.getData().getAuthority())
                    &&checkCallingOrSelfUriPermission(data.getData(),Intent.FLAG_GRANT_READ_URI_PERMISSION)==android.content.pm.PackageManager.PERMISSION_GRANTED)
                    resultUri=data.getData();
                if(resultUri==null)message("Máy ảnh chưa trả về tệp.");
            }
            if(resultUri==null)file.delete();
            picker.onReceiveValue(resultUri==null?null:new Uri[]{resultUri});picker=null;
        }
        if(req==10&&picker!=null){
            Uri[] files=null;
            if(result==RESULT_OK&&data!=null){
                ClipData items=data.getClipData();
                if(items!=null){
                    files=new Uri[Math.min(items.getItemCount(),5)];
                    for(int i=0;i<files.length;i++)files[i]=items.getItemAt(i).getUri();
                }else if(data.getData()!=null)files=new Uri[]{data.getData()};
            }
            if(files!=null)for(Uri f:files)if(f==null||!"content".equals(f.getScheme())){files=null;break;}
            picker.onReceiveValue(files);picker=null;
        }
        if((req==11||req==12)&&result==RESULT_OK&&data!=null&&trusted()){
            List<String> words=data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
            if(words!=null&&!words.isEmpty())page.evaluateJavascript("window.tuanDictate?.("+JSONObject.quote(words.get(0))+","+(req==12)+")",null);
        }
    }
    @Override public void onBackPressed(){
        page.evaluateJavascript("window.tuanBack?.()",result->{if(!"true".equals(result))moveTaskToBack(true);});
    }
    @Override protected void onDestroy(){if(picker!=null)picker.onReceiveValue(null);if(speechPort!=null){speechPort.close();speechPort=null;}voice.shutdown();page.destroy();super.onDestroy();}
}
