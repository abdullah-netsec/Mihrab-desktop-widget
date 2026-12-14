package app.mihrab.widget

import android.content.Context
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Column
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider

class MihrabGlanceWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val prefs = context.getSharedPreferences("mihrab_widget_prefs", Context.MODE_PRIVATE)
        val city = prefs.getString("city", "Makkah") ?: "Makkah"
        val nextPrayer = prefs.getString("nextPrayer", "Maghrib") ?: "Maghrib"
        val arabicName = prefs.getString("arabicName", "المغرب") ?: "المغرب"
        val adhanClock = prefs.getString("adhanClock", "05:42 PM") ?: "05:42 PM"
        val loggedCount = prefs.getInt("completedToday", 0)

        provideContent {
            Column(
                modifier = GlanceModifier
                    .fillMaxSize()
                    .background(Color(0xFF0B1120))
                    .padding(14.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = city,
                    style = TextStyle(color = ColorProvider(Color(0xFF94A3B8)))
                )
                Spacer(GlanceModifier.height(4.dp))
                Text(
                    text = "$nextPrayer  $arabicName",
                    style = TextStyle(color = ColorProvider(Color(0xFFD4AF37)))
                )
                Spacer(GlanceModifier.height(4.dp))
                Text(
                    text = "Adhan $adhanClock",
                    style = TextStyle(color = ColorProvider(Color.White))
                )
                Spacer(GlanceModifier.height(8.dp))
                Text(
                    text = "Logged $loggedCount/5 today",
                    style = TextStyle(color = ColorProvider(Color(0xFF34D399)))
                )
            }
        }
    }
}
