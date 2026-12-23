package app.raseed;
import android.Manifest; import android.app.Activity; import android.content.*; import android.content.pm.PackageManager; import android.net.Uri; import android.os.*; import android.provider.MediaStore; import android.util.Base64; import android.view.View; import android.webkit.*; import java.io.*;
/* غلاف خفيف: بيفتح التطبيق من الموقع فبيتحدث لوحده. بيضيف الكاميرا واختيار الملفات والحفظ في التنزيلات. */
public class MainActivity extends Activity {
  static final String HOST="ziadjksi-creator.github.io",HOME="https://"+HOST+"/raseed/app/"; WebView w; ValueCallback<Uri[]> pick; PermissionRequest cam;
  static boolean ours(Uri u){ return u!=null&&"https".equals(u.getScheme())&&HOST.equals(u.getHost())&&u.getPath()!=null&&u.getPath().startsWith("/raseed/app/"); }
  protected void onCreate(Bundle b){ super.onCreate(b); if(Build.VERSION.SDK_INT>=27) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR); w=new WebView(this); w.setBackgroundColor(0xFFF3F5FC); setContentView(w);
    WebSettings s=w.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setMediaPlaybackRequiresUserGesture(false); s.setTextZoom(100); s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW); w.setOverScrollMode(View.OVER_SCROLL_NEVER); w.addJavascriptInterface(new Api(),"AndroidRaseed");
    w.setWebChromeClient(new WebChromeClient(){
      public void onPermissionRequest(final PermissionRequest r){ runOnUiThread(new Runnable(){ public void run(){ boolean v=false; for(String x:r.getResources()) if(PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(x)) v=true; if(!v||!HOST.equals(r.getOrigin().getHost())){ r.deny(); return; } if(checkSelfPermission(Manifest.permission.CAMERA)==PackageManager.PERMISSION_GRANTED) ok(r); else { cam=r; requestPermissions(new String[]{Manifest.permission.CAMERA},7); } } }); }
      public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams p){ if(pick!=null) pick.onReceiveValue(null); pick=cb; try{ startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"),21); }catch(Throwable x){ pick=null; return false; } return true; } });
    w.setWebViewClient(new WebViewClient(){
      public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){ Uri u=r.getUrl(); if(ours(u)) return false; if("retry".equals(u.getScheme())){ v.loadUrl(HOME); return true; } if(r.isForMainFrame()&&r.hasGesture()&&"https".equals(u.getScheme())) try{ startActivity(new Intent(Intent.ACTION_VIEW,u)); }catch(Throwable x){} return true; }
      public void onReceivedError(WebView v,WebResourceRequest r,WebResourceError e){ if(r.isForMainFrame()) v.loadDataWithBaseURL(null,"<html dir=rtl lang=ar><meta name=viewport content='width=device-width'><body style='font:18px sans-serif;text-align:center;padding:35vh 24px 0;background:#f3f5fc;color:#18204a'><p>مفيش اتصال بالنت</p><p style='font-size:15px'>أول فتحة للتطبيق محتاجة نت.</p><a href='retry:1' style='display:inline-block;padding:12px 28px;border-radius:12px;background:#2436a8;color:#fff;text-decoration:none'>جرّب تاني</a>","text/html","utf-8",null); }
      public boolean onRenderProcessGone(WebView v,RenderProcessGoneDetail d){ recreate(); return true; } });
    w.loadUrl(HOME); }
  static void ok(PermissionRequest r){ r.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE}); }
  public void onRequestPermissionsResult(int c,String[] p,int[] g){ if(c==7&&cam!=null){ if(g.length>0&&g[0]==PackageManager.PERMISSION_GRANTED) ok(cam); else cam.deny(); cam=null; } }
  protected void onActivityResult(int r,int k,Intent d){ if(r==21&&pick!=null){ pick.onReceiveValue(k==RESULT_OK&&d!=null&&d.getData()!=null?new Uri[]{d.getData()}:null); pick=null; } }
  protected void onPause(){ super.onPause(); w.onPause(); } protected void onResume(){ super.onResume(); w.onResume(); }
  protected void onDestroy(){ w.destroy(); super.onDestroy(); }
  public void onBackPressed(){ w.evaluateJavascript("!!(window.__back&&__back())",new ValueCallback<String>(){ public void onReceiveValue(String v){ if(!"true".equals(v)) moveTaskToBack(true); } }); }
  class Api { @JavascriptInterface public void save(final String name,final String mime,String b64){ boolean done=false; Uri u=null; try{ byte[] a=Base64.decode(b64,Base64.DEFAULT); String n=name.replaceAll("[\\\\/:*?\"<>|]"," "); OutputStream o;
        if(Build.VERSION.SDK_INT>=29){ ContentValues v=new ContentValues(); v.put(MediaStore.MediaColumns.DISPLAY_NAME,n); v.put(MediaStore.MediaColumns.MIME_TYPE,mime); v.put(MediaStore.MediaColumns.RELATIVE_PATH,Environment.DIRECTORY_DOWNLOADS); u=getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI,v); o=getContentResolver().openOutputStream(u); }
        else { if(checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE)!=PackageManager.PERMISSION_GRANTED){ requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE},8); msg("اسمح بالحفظ وجرّب تاني"); return; } o=new FileOutputStream(new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS),n)); }
        o.write(a); o.close(); done=true; }catch(Throwable x){} if(!done){ msg("الملف ماتحفظش"); return; }
      if(u!=null){ final Uri f=u; runOnUiThread(new Runnable(){ public void run(){ try{ startActivity(Intent.createChooser(new Intent(Intent.ACTION_VIEW).setDataAndType(f,mime).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION),"افتح الملف")); }catch(Throwable x){} } }); } } }
  void msg(final String t){ runOnUiThread(new Runnable(){ public void run(){ android.widget.Toast.makeText(MainActivity.this,t,android.widget.Toast.LENGTH_LONG).show(); } }); }
}
