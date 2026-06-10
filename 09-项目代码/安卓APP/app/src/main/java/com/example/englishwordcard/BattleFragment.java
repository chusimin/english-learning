package com.example.englishwordcard;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.Toast;
import androidx.fragment.app.Fragment;

import com.example.englishwordcard.api.ApiClient;
import com.example.englishwordcard.api.ApiInterface;
import com.example.englishwordcard.model.Battle;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class BattleFragment extends Fragment {

    private Button btnFindOpponent, btnBattleHistory;

    public BattleFragment() {
        // Required empty public constructor
    }

    @Override
    public View onCreateView(LayoutInflater inflater, ViewGroup container, Bundle savedInstanceState) {
        // Inflate the layout for this fragment
        View view = inflater.inflate(R.layout.fragment_battle, container, false);

        // 初始化控件
        btnFindOpponent = view.findViewById(R.id.btn_find_opponent);
        btnBattleHistory = view.findViewById(R.id.btn_battle_history);

        // 寻找对手按钮点击事件
        btnFindOpponent.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                findOpponent();
            }
        });

        // 对战记录按钮点击事件
        btnBattleHistory.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                showBattleHistory();
            }
        });

        return view;
    }

    // 寻找对手
    private void findOpponent() {
        // 模拟寻找对手的过程
        Toast.makeText(getContext(), "正在寻找对手...", Toast.LENGTH_SHORT).show();

        // 这里可以添加实际的匹配逻辑
        // 例如调用API创建对战
        createBattle();
    }

    // 创建对战
    private void createBattle() {
        // 模拟用户ID，实际应该从登录状态获取
        int currentUserId = 1;
        int opponentId = 2; // 模拟对手ID

        Battle battle = new Battle(currentUserId, opponentId);

        ApiInterface apiInterface = ApiClient.getClient().create(ApiInterface.class);
        Call<Battle> call = apiInterface.createBattle(battle);

        call.enqueue(new Callback<Battle>() {
            @Override
            public void onResponse(Call<Battle> call, Response<Battle> response) {
                if (response.isSuccessful() && response.body() != null) {
                    Toast.makeText(getContext(), "对战创建成功！", Toast.LENGTH_SHORT).show();
                    // 跳转到对战界面
                }
            }

            @Override
            public void onFailure(Call<Battle> call, Throwable t) {
                Toast.makeText(getContext(), "对战创建失败，请重试", Toast.LENGTH_SHORT).show();
            }
        });
    }

    // 显示对战记录
    private void showBattleHistory() {
        // 这里可以添加显示对战记录的逻辑
        Toast.makeText(getContext(), "显示对战记录", Toast.LENGTH_SHORT).show();
    }
}