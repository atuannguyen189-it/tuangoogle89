package vn.tuan.glass;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;

public class Widget extends AppWidgetProvider {
    @Override public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget);
        int[] buttons = {R.id.chat, R.id.voice, R.id.photo, R.id.translate};
        String[] actions = {"chat","voice","photo","translate"};
        for (int i=0; i<buttons.length; i++) {
            Intent intent = new Intent(context, Main.class).setAction(actions[i]);
            views.setOnClickPendingIntent(buttons[i], PendingIntent.getActivity(context, i, intent,
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
        }
        manager.updateAppWidget(ids, views);
    }
}
