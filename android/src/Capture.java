package vn.tuan.glass;

import android.content.*;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;
import java.util.UUID;

/** Only grant the camera access to its own temporary output URI. */
public final class Capture extends ContentProvider {
    private static final String AUTH="vn.tuan.glass.capture";
    private static File folder(Context c){return new File(c.getCacheDir(),"camera");}
    static Uri create(Context c,boolean video){
        File dir=folder(c);
        if(!dir.isDirectory()&&!dir.mkdirs())throw new IllegalStateException();
        String name=UUID.randomUUID().toString()+(video?".mp4":".jpg");
        return new Uri.Builder().scheme("content").authority(AUTH).appendPath(name).build();
    }
    static File resolve(Context c,Uri uri){
        String name=uri.getLastPathSegment();
        if(!AUTH.equals(uri.getAuthority())||uri.getPathSegments().size()!=1||
           name==null||!name.matches("[0-9a-f-]{36}[.](jpg|mp4)"))throw new IllegalArgumentException();
        return new File(folder(c),name);
    }
    @Override public boolean onCreate(){
        File[] old=folder(getContext()).listFiles();
        if(old!=null)for(File f:old)if(f.lastModified()<System.currentTimeMillis()-86400000L)f.delete();
        return true;
    }
    @Override public String getType(Uri u){
        return resolve(getContext(),u).getName().endsWith(".mp4")?"video/mp4":"image/jpeg";
    }
    @Override public ParcelFileDescriptor openFile(Uri u,String mode)throws FileNotFoundException{
        return ParcelFileDescriptor.open(resolve(getContext(),u),ParcelFileDescriptor.parseMode(mode));
    }
    @Override public Cursor query(Uri u,String[] cols,String selection,String[] args,String order){
        File f=resolve(getContext(),u);
        if(cols==null)cols=new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE};
        MatrixCursor result=new MatrixCursor(cols);
        MatrixCursor.RowBuilder row=result.newRow();
        for(String key:cols){
            if(OpenableColumns.DISPLAY_NAME.equals(key))row.add(f.getName());
            else if(OpenableColumns.SIZE.equals(key))row.add(f.length());
            else row.add(null);
        }
        return result;
    }
    @Override public int delete(Uri u,String s,String[] a){throw new UnsupportedOperationException();}
    @Override public int update(Uri u,ContentValues v,String s,String[] a){throw new UnsupportedOperationException();}
    @Override public Uri insert(Uri u,ContentValues v){throw new UnsupportedOperationException();}
}
