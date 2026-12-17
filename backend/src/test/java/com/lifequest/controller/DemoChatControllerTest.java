package com.lifequest.controller;

import com.lifequest.service.GroqClient;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:demochat",
        "spring.jpa.hibernate.ddl-auto=none",
        "supabase.url=https://example.invalid",
        "supabase.service-role-key=test",
        "spring.security.oauth2.resourceserver.jwt.jwk-set-uri=https://example.invalid/jwks"
})
@AutoConfigureMockMvc
class DemoChatControllerTest {
    @Autowired MockMvc mvc;
    @MockitoBean GroqClient groq;

    @Test
    void anonymousChatIsValidatedAndBounded() throws Exception {
        String body = """
                {"message":"Hola","summary":"Nivel 104","history":[]}
                """;
        mvc.perform(post("/api/chat/messages").contentType("application/json").content(body))
                .andExpect(status().isUnauthorized());
        mvc.perform(post("/api/demo/chat").contentType("application/json").content(body.replace("Hola", " ")))
                .andExpect(status().isBadRequest());
        when(groq.demoReply(anyString(), anyList(), eq("Hola"))).thenReturn(new GroqClient.DemoReply("Hola, aventurero", java.util.List.of()));
        for (int i = 0; i < 20; i++) {
            mvc.perform(post("/api/demo/chat").contentType("application/json").content(body))
                    .andExpect(status().isOk()).andExpect(jsonPath("$.reply").value("Hola, aventurero"));
        }
        mvc.perform(post("/api/demo/chat").contentType("application/json").content(body))
                .andExpect(status().isTooManyRequests());
        verify(groq, times(20)).demoReply(anyString(), anyList(), eq("Hola"));
        verifyNoMoreInteractions(groq);
    }
}
